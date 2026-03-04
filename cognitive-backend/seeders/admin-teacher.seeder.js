/**
 * Admin & Teacher Seeder
 * 
 * Seeds 2 admin users and 10 teacher users
 * Can be run independently or via run-all-seeders
 */

require('dotenv').config();

const admins = [
  {
    firstName: 'Admin',
    lastName: 'One',
    email: 'admin1@cognivia.com',
    password: 'Admin@123',
    role: 'admin'
  },
  {
    firstName: 'Admin',
    lastName: 'Two',
    email: 'admin2@cognivia.com',
    password: 'Admin@123',
    role: 'admin'
  }
];

const teachers = [
  {
    firstName: 'Rajesh',
    lastName: 'Mehta',
    email: 'rajesh.mehta@test.com',
    password: 'Teacher@123',
    role: 'teacher',
    specialization: 'Mathematics',
    institution: 'Test School',
    location: 'Mumbai'
  },
  {
    firstName: 'Sunita',
    lastName: 'Desai',
    email: 'sunita.desai@test.com',
    password: 'Teacher@123',
    role: 'teacher',
    specialization: 'Physics',
    institution: 'Test School',
    location: 'Delhi'
  },
  {
    firstName: 'Vikram',
    lastName: 'Iyer',
    email: 'vikram.iyer@test.com',
    password: 'Teacher@123',
    role: 'teacher',
    specialization: 'Chemistry',
    institution: 'Test School',
    location: 'Bangalore'
  },
  {
    firstName: 'Kavita',
    lastName: 'Nair',
    email: 'kavita.nair@test.com',
    password: 'Teacher@123',
    role: 'teacher',
    specialization: 'Biology',
    institution: 'Test School',
    location: 'Chennai'
  },
  {
    firstName: 'Amit',
    lastName: 'Joshi',
    email: 'amit.joshi@test.com',
    password: 'Teacher@123',
    role: 'teacher',
    specialization: 'English',
    institution: 'Test School',
    location: 'Pune'
  },
  {
    firstName: 'Meena',
    lastName: 'Kulkarni',
    email: 'meena.kulkarni@test.com',
    password: 'Teacher@123',
    role: 'teacher',
    specialization: 'History',
    institution: 'Test School',
    location: 'Hyderabad'
  },
  {
    firstName: 'Sanjay',
    lastName: 'Rao',
    email: 'sanjay.rao@test.com',
    password: 'Teacher@123',
    role: 'teacher',
    specialization: 'Geography',
    institution: 'Test School',
    location: 'Kolkata'
  },
  {
    firstName: 'Pooja',
    lastName: 'Agarwal',
    email: 'pooja.agarwal@test.com',
    password: 'Teacher@123',
    role: 'teacher',
    specialization: 'Computer Science',
    institution: 'Test School',
    location: 'Ahmedabad'
  },
  {
    firstName: 'Deepak',
    lastName: 'Chopra',
    email: 'deepak.chopra@test.com',
    password: 'Teacher@123',
    role: 'teacher',
    specialization: 'Economics',
    institution: 'Test School',
    location: 'Jaipur'
  },
  {
    firstName: 'Neha',
    lastName: 'Gupta',
    email: 'neha.gupta@test.com',
    password: 'Teacher@123',
    role: 'teacher',
    specialization: 'Political Science',
    institution: 'Test School',
    location: 'Lucknow'
  }
];

async function seedAdminsAndTeachers() {
  try {
    console.log('🌱 Starting Admin & Teacher Seeder...');

    let adminCount = 0;
    let teacherCount = 0;

    // Seed Admins
    console.log('\n📋 Seeding Admins...');
    for (const adminData of admins) {
      const { email, password, role, firstName, lastName } = adminData;

      // Check if user already exists
      const existingUser = await AppUser.findOne({ email });
      if (existingUser) {
        console.log(`⏭️  Admin ${email} already exists, skipping...`);
        continue;
      }

      // Create AppUser (let beforeCreate lifecycle hash password)
      const appUser = await AppUser.create({
        email,
        password, // plain text, will be hashed by model
        emailVerified: true,
        authMethod: 'email',
        role: 'admin',
        status: 'active'
      }).fetch();

      console.log(`✅ Created Admin: ${firstName} ${lastName} (${email})`);
      adminCount++;
    }

    // Seed Teachers
    console.log('\n👨‍🏫 Seeding Teachers...');
    for (const teacherData of teachers) {
      const { email, password, role, firstName, lastName, specialization, institution, location } = teacherData;

      // Check if user already exists
      const existingUser = await AppUser.findOne({ email });
      if (existingUser) {
        console.log(`⏭️  Teacher ${email} already exists, skipping...`);
        continue;
      }

      // Create AppUser (let beforeCreate lifecycle hash password)
      const appUser = await AppUser.create({
        email,
        password, // plain text, will be hashed by model
        emailVerified: true,
        authMethod: 'email',
        role: 'teacher',
        status: 'active'
      }).fetch();

      console.log(`✅ Created Teacher: ${firstName} ${lastName} (${specialization}) - ${email}`);
      teacherCount++;

      // TODO: If Educator/Teacher model exists, create profile here
      // Example:
      // const educator = await Educator.create({
      //   userId: appUser.id,
      //   fullName: `${firstName} ${lastName}`,
      //   specialization,
      //   institution,
      //   location,
      //   status: 'active'
      // }).fetch();
    }

    console.log('\n✨ Admin & Teacher seeding completed successfully!');
    console.log(`📊 Admins seeded: ${adminCount}`);
    console.log(`📊 Teachers seeded: ${teacherCount}`);
    console.log(`📊 Total users seeded: ${adminCount + teacherCount}`);

  } catch (error) {
    console.error('❌ Error seeding admins and teachers:', error);
    throw error;
  }
}

// Export for use in run-all-seeders
module.exports = seedAdminsAndTeachers;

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
      await seedAdminsAndTeachers();
      sails.lower();
      process.exit(0);
    } catch (error) {
      console.error('❌ Seeding failed:', error);
      sails.lower();
      process.exit(1);
    }
  });
}
