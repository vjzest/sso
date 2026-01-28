const mongoose = require('mongoose');

const mongoUri = 'mongodb+srv://azram:azram123@cluster0.bw18vwb.mongodb.net/PASSPORT_VISA_SSO?retryWrites=true&w=majority&appName=Cluster0';

async function updateMusthafa() {
    try {
        await mongoose.connect(mongoUri);
        console.log('Connected to MongoDB');

        const email = 'musthafa@gmail.com';
        const projectAccessToAdd = [
            {
                "project": "chicago-visa",
                "roleId": "678cdbf2edeaf7cf71165cc5",
                "enabled": true
            },
            {
                "project": "jet-passport",
                "roleId": "678cdbf2edeaf7cf71165cc5",
                "enabled": true
            },
            {
                "project": "chicago-visa-passport",
                "roleId": "678cdbf2edeaf7cf71165cc5",
                "enabled": true
            }
        ];

        // We will set the projectAccess array directly to ensure all 3 are there
        const result = await mongoose.connection.db.collection('users').updateOne(
            { email: email },
            {
                $set: {
                    projectAccess: projectAccessToAdd
                }
            }
        );

        if (result.matchedCount > 0) {
            console.log(`Successfully updated project access for ${email}`);
        } else {
            console.log(`User ${email} not found.`);
        }

        await mongoose.disconnect();
    } catch (err) {
        console.error('Error:', err);
    }
}

updateMusthafa();
