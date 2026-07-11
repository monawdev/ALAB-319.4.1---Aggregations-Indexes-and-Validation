import 'dotenv/config';

import express from 'express';

import connectDB from './db.js';

import Grade from './models/grades.js';

const app = express();

const port = 3000;

app.use(express.json());


// Existing route
app.get('/', async (req, res) => {

    const result = await Grade.aggregate([
        {
            $project: {
                class_id: 1,
                average: {
                    $avg: "$scores.score"
                }
            }
        },
        {
            $limit: 3
        }
    ]);

    res.send(result);
});


// PART 2: GET /grades/stats
app.get('/grades/stats', async (req, res) => {

    try {

        const result = await Grade.aggregate([

            // Calculate average for each learner
            {
                $project: {
                    learner_id: 1,
                    average: {
                        $avg: "$scores.score"
                    }
                }
            },


            // Group statistics
            {
                $group: {
                    _id: null,

                    totalLearners: {
                        $sum: 1
                    },

                    learnersAbove70: {
                        $sum: {
                            $cond: [
                                {
                                    $gt: ["$average", 70]
                                },
                                1,
                                0
                            ]
                        }
                    }
                }
            },


            // Calculate percentage
            {
                $project: {

                    _id: 0,

                    totalLearners: 1,

                    learnersAbove70: 1,

                    percentageAbove70: {
                        $multiply: [
                            {
                                $divide: [
                                    "$learnersAbove70",
                                    "$totalLearners"
                                ]
                            },
                            100
                        ]
                    }
                }
            }

        ]);


        res.send(result);

    } catch (error) {

        res.status(500).send(error);

    }

});



// PART 2: GET /grades/stats/:id
app.get('/grades/stats/:id', async (req, res) => {

    try {

        const classId = Number(req.params.id);


        const result = await Grade.aggregate([

            // Only selected class
            {
                $match: {
                    class_id: classId
                }
            },


            // Calculate average
            {
                $project: {
                    learner_id: 1,
                    average: {
                        $avg: "$scores.score"
                    }
                }
            },


            // Group
            {
                $group: {

                    _id: null,

                    totalLearners: {
                        $sum: 1
                    },

                    learnersAbove70: {

                        $sum: {

                            $cond: [

                                {
                                    $gt: [
                                        "$average",
                                        70
                                    ]
                                },

                                1,

                                0

                            ]

                        }

                    }

                }
            },


            // Percentage
            {
                $project: {

                    _id: 0,

                    totalLearners: 1,

                    learnersAbove70: 1,

                    percentageAbove70: {

                        $multiply: [

                            {

                                $divide: [

                                    "$learnersAbove70",

                                    "$totalLearners"

                                ]

                            },

                            100

                        ]

                    }

                }
            }


        ]);


        res.send(result);


    } catch (error) {

        res.status(500).send(error);

    }

});




async function startServer() {

    await connectDB();


    app.listen(port, () => {

        console.log(`Listening on port ${port}`);

    });

}


startServer();