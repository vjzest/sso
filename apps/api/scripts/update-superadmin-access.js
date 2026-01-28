const mongoose = require('mongoose');

const mongoUri = 'mongodb+srv://azram:azram123@cluster0.bw18vwb.mongodb.net/PASSPORT_VISA_SSO?retryWrites=true&w=majority&appName=Cluster0';

async function updateSuperAdmin() {
    try {
        await mongoose.connect(mongoUri);
        console.log('Connected to MongoDB');

        const email = 'superadmin@gmail.com';
        const projectAccessToAdd = {
            project: 'chicago-visa-passport',
            roleId: '678cdbf2edeaf7cf71165cc5',
            enabled: true
        };

        const result = await mongoose.connection.db.collection('users').updateOne(
            { email: email },
            {
                $addToSet: {
                    projectAccess: projectAccessToAdd
                }
            }
        );

        if (result.modifiedCount > 0) {
            console.log(`Successfully added chicago-visa-passport access to ${email}`);
        } else {
            console.log(`No changes made to ${email}. Check if the user exists or already has access.`);
        }

        await mongoose.disconnect();
    } catch (err) {
        console.error('Error:', err);
    }
}

updateSuperAdmin();
