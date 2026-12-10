const express = require('express');
const router = express.Router();
const connectToDatabase = require('../models/db');
const bcryptjs = require('bcryptjs');
const jwt = require('jsonwebtoken');
const logger = require('../logger');
const { body, validationResult } = require('express-validator');

require('dotenv').config();

const jwtSecret = process.env.JWT_SECRET;

// REGISTER API
router.post('/register', async (req, res) => {
    try {
        const db = await connectToDatabase();
        const collection = db.collection('users');

        const existingUser = await collection.findOne({
            email: req.body.email
        });

        if (existingUser) {
            return res.status(400).send('User already exists');
        }

        const salt = await bcryptjs.genSalt(10);
        const hash = await bcryptjs.hash(req.body.password, salt);

        const email = req.body.email;

        const user = await collection.insertOne({
            firstName: req.body.firstName,
            lastName: req.body.lastName,
            email: email,
            password: hash
        });

        const authtoken = jwt.sign(
            { userId: user.insertedId },
            jwtSecret
        );

        logger.info('User registered successfully');

        res.status(201).json({
            authtoken,
            email
        });

    } catch (e) {
        logger.error(e);
        return res.status(500).send('Internal server error');
    }
});


// LOGIN API
router.post('/login', async (req, res) => {
    try {
        const db = await connectToDatabase();
        const collection = db.collection('users');

        const user = await collection.findOne({
            email: req.body.email
        });

        if (!user) {
            return res.status(404).send('User not found');
        }

        const passwordMatch = await bcryptjs.compare(
            req.body.password,
            user.password
        );

        if (!passwordMatch) {
            return res.status(400).send('Invalid password');
        }

        const userName = `${user.firstName} ${user.lastName}`;
        const userEmail = user.email;

        const authtoken = jwt.sign(
            { userId: user._id },
            jwtSecret
        );

        logger.info('User logged in successfully');

        res.json({
            authtoken,
            userName,
            userEmail
        });

    } catch (e) {
        logger.error(e);
        return res.status(500).send('Internal server error');
    }
});


// UPDATE PROFILE API
router.put(
    '/update',
    [
        body('firstName', 'First name is required').notEmpty(),
        body('lastName', 'Last name is required').notEmpty(),
        body('email', 'Enter a valid email').isEmail()
    ],
    async (req, res) => {

        // Task 2: Validate input
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return res.status(400).json({
                errors: errors.array()
            });
        }

        try {
            // Task 3: Check email in headers
            const email = req.header('email');

            if (!email) {
                return res.status(400).send(
                    'Email is required in headers'
                );
            }

            // Task 4: Connect to MongoDB
            const db = await connectToDatabase();
            const collection = db.collection('users');

            // Task 5: Find existing user
            const existingUser = await collection.findOne({
                email: email
            });

            if (!existingUser) {
                return res.status(404).send('User not found');
            }

            // Prepare updated fields
            const updatedFields = {
                firstName: req.body.firstName,
                lastName: req.body.lastName,
                email: req.body.email,
                updatedAt: new Date()
            };

            // Hash password if provided
            if (req.body.password) {
                const salt = await bcryptjs.genSalt(10);

                updatedFields.password = await bcryptjs.hash(
                    req.body.password,
                    salt
                );
            }

            // Task 6: Update user credentials
            await collection.updateOne(
                { _id: existingUser._id },
                { $set: updatedFields }
            );

            // Task 7: Generate JWT
            const authtoken = jwt.sign(
                { userId: existingUser._id },
                jwtSecret
            );

            logger.info('User profile updated successfully');

            res.json({ authtoken });

        } catch (e) {
            logger.error(e);
            return res.status(500).send('Internal server error');
        }
    }
);


module.exports = router;