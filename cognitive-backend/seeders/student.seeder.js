/**
 * Student Seeder
 * 
 * Seeds 6 test students from grades 6-12
 * Can be run independently or via run-all-seeders
 */

require('dotenv').config();
const bcrypt = require('bcrypt');


const students = [
  {
    // Grade 6 Student
    firstName: 'Aarav',
    lastName: 'Sharma',
    email: 'aarav.sharma@test.com',
    password: 'Test@123',
    grade: 6,
    section: 'A',
    institution: 'Test School',
    location: 'Mumbai',
    preferredLanguage: 'en',
    role: 'student'
  },
  {
    // Grade 7 Student
    firstName: 'Priya',
    lastName: 'Patel',
    email: 'priya.patel@test.com',
    password: 'Test@123',
    grade: 7,
    section: 'B',
    institution: 'Test School',
    location: 'Delhi',
    preferredLanguage: 'en',
    role: 'student'
  },
  {
    // Grade 8 Student
    firstName: 'Rohan',
    lastName: 'Kumar',
    email: 'rohan.kumar@test.com',
    password: 'Test@123',
    grade: 8,
    section: 'A',
    institution: 'Test School',
    location: 'Bangalore',
    preferredLanguage: 'en',
    role: 'student'
  },
  {
    // Grade 9 Student
    firstName: 'Ananya',
    lastName: 'Singh',
    email: 'ananya.singh@test.com',
    password: 'Test@123',
    grade: 9,
    section: 'C',
    institution: 'Test School',
    location: 'Pune',
    preferredLanguage: 'en',
    role: 'student'
  },
  {
    // Grade 10 Student
    firstName: 'Arjun',
    lastName: 'Reddy',
    email: 'arjun.reddy@test.com',
    password: 'Test@123',
    grade: 10,
    section: 'A',
    institution: 'Test School',
    location: 'Hyderabad',
    preferredLanguage: 'en',
    role: 'student'
  },
  {
    // Grade 12 Student
    firstName: 'Diya',
    lastName: 'Verma',
    email: 'diya.verma@test.com',
    password: 'Test@123',
    grade: 12,
    section: 'B',
    institution: 'Test School',
    location: 'Chennai',
    preferredLanguage: 'en',
    role: 'student'
  }
];

async function seedStudents() {
  try {
    console.log('🌱 Starting Student Seeder...');

    // Hash passwords and create app users + students
    for (const studentData of students) {
      const { email, password, role, ...studentInfo } = studentData;

      // Check if user already exists
      const existingUser = await AppUser.findOne({ email });
      if (existingUser) {
        console.log(`⏭️  User ${email} already exists, skipping...`);
        continue;
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Create AppUser (don't specify id, let MongoDB generate it)
      const appUser = await AppUser.create({
        email,
        password: hashedPassword,
        emailVerified: true,
        authMethod: 'email',
        role: 'student',
        status: 'active'
      }).fetch();

      console.log(`✅ Created AppUser: ${email} (ID: ${appUser.id})`);

      // Create Student profile (don't specify id, let MongoDB generate it)
      const student = await Student.create({
        userId: appUser.id,
        fullName: `${studentInfo.firstName} ${studentInfo.lastName}`,
        grade: studentInfo.grade,
        school: studentInfo.institution,
        board: 'CBSE',  // Default board
        preferredLanguage: studentInfo.preferredLanguage,
        enrollmentDate: new Date(),
        status: 'active',
        interests: [],
        accommodations: [],
        learningPreferences: [],
        accommodations: [],
        timezone: 'Asia/Kolkata',
        lastActiveAt: new Date(),
        metadata: {}
      }).fetch();

      console.log(`✅ Created Student: ${studentInfo.firstName} ${studentInfo.lastName} (Grade ${studentInfo.grade})`);
    }

    console.log('✨ Student seeding completed successfully!');
    console.log(`📊 Total students seeded: ${students.length}`);

  } catch (error) {
    console.error('❌ Error seeding students:', error);
    throw error;
  }
}

// Export for use in run-all-seeders
module.exports = seedStudents;

// Allow running independently
if (require.main === module) {
  // Load environment variables
  require('dotenv').config();
  
  // Load Sails
  const sails = require('sails');

  sails.lift({
    hooks: { grunt: false },
    log: { level: 'warn' }
  }, async (err) => {
    if (err) {
      console.error('❌ Failed to lift Sails:', err);
      process.exit(1);
    }

    try {
      await seedStudents();
      sails.lower();
      process.exit(0);
    } catch (error) {
      console.error('❌ Seeding failed:', error);
      sails.lower();
      process.exit(1);
    }
  });
}
