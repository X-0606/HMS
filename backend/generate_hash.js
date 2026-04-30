// Run: node backend/generate_hash.js
// Use output hashes to update admin and student password_hash in database
import bcrypt from 'bcrypt';

const passwords = {
    'admin123': 'For admin account',
    'Nen':'Adminaccn'
};

for (const [pwd, desc] of Object.entries(passwords)) {
    const hash = await bcrypt.hash(pwd, 10);
    console.log(`\n${desc} (${pwd}):\n${hash}`);
}
