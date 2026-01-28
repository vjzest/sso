const mongoose = require('mongoose');

const mongoUri = 'mongodb+srv://azram:azram123@cluster0.bw18vwb.mongodb.net/PASSPORT_VISA_SSO?retryWrites=true&w=majority&appName=Cluster0';

async function checkUsers() {
    try {
        await mongoose.connect(mongoUri);
        console.log('Connected to MongoDB');

        const users = await mongoose.connection.db.collection('users').find({}).toArray();
        console.log('Total users:', users.length);
        users.forEach(u => {
            console.log(`Email: ${u.email}, Username: ${u.username}, SuperAdmin: ${u.isSuperAdmin}, Projects: ${JSON.stringify(u.projectAccess)}`);
        });

        await mongoose.disconnect();
    } catch (err) {
        console.error('Error:', err);
    }
}

checkUsers();
