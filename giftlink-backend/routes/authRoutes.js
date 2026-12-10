const express = require('express');
const router = express.Router();
const connectToDatabase = require('../models/db');
const bcryptjs = require('bcryptjs');
const jwt = require('jsonwebtoken');
const logger = require('../logger');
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
        // Task 1: Connect to MongoDB
        const db = await connectToDatabase();

        // Task 2: Access users collection
        const collection = db.collection('users');

        // Task 3: Find user by email
        const user = await collection.findOne({
            email: req.body.email
        });

        // Task 7: Check if user exists
        if (!user) {
            return res.status(404).send('User not found');
        }

        // Task 4: Compare entered password with hashed password
        const passwordMatch = await bcryptjs.compare(
            req.body.password,
            user.password
        );

        if (!passwordMatch) {
            return res.status(400).send('Invalid password');
        }

        // Task 5: Fetch user details
        const userName = `${user.firstName} ${user.lastName}`;
        const userEmail = user.email;

        // Task 6: Create JWT authentication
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

module.exports = router;