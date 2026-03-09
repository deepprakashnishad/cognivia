/**
 * Admin & Educator Seeder
 * 
 * Seeds 2 admin users and 10 educator users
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

const educators = [
  {
    firstName: 'Rajesh',
    lastName: 'Mehta',
    email: 'rajesh.mehta@test.com',
    password: 'Educator@123',
    role: 'educator',
    specialization: 'Mathematics',
    institution: 'Test School',
    location: 'Mumbai'
  },
  {
    firstName: 'Sunita',
    lastName: 'Desai',
    email: 'sunita.desai@test.com',
    password: 'Educator@123',
    role: 'educator',
    specialization: 'Physics',
    institution: 'Test School',
    location: 'Delhi'
  },
  {
    firstName: 'Vikram',
    lastName: 'Iyer',
    email: 'vikram.iyer@test.com',
    password: 'Educator@123',
    role: 'educator',
    specialization: 'Chemistry',
    institution: 'Test School',
    location: 'Bangalore'
  },
  {
    firstName: 'Kavita',
    lastName: 'Nair',
    email: 'kavita.nair@test.com',
    password: 'Educator@123',
    role: 'educator',
    specialization: 'Biology',
    institution: 'Test School',
    location: 'Chennai'
  },
  {
    firstName: 'Amit',
    lastName: 'Joshi',
    email: 'amit.joshi@test.com',
    password: 'Educator@123',
    role: 'educator',
    specialization: 'English',
    institution: 'Test School',
    location: 'Pune'
  },
  {
    firstName: 'Meena',
    lastName: 'Kulkarni',
    email: 'meena.kulkarni@test.com',
    password: 'Educator@123',
    role: 'educator',
    specialization: 'History',
    institution: 'Test School',
    location: 'Hyderabad'
  },
  {
    firstName: 'Sanjay',
    lastName: 'Rao',
    email: 'sanjay.rao@test.com',
    password: 'Educator@123',
    role: 'educator',
    specialization: 'Geography',
    institution: 'Test School',
    location: 'Kolkata'
  },
  {
    firstName: 'Pooja',
    lastName: 'Agarwal',
    email: 'pooja.agarwal@test.com',
    password: 'Educator@123',
    role: 'educator',
    specialization: 'Computer Science',
    institution: 'Test School',
    location: 'Ahmedabad'
  },
  {
    firstName: 'Deepak',
    lastName: 'Chopra',
    email: 'deepak.chopra@test.com',
    password: 'Educator@123',
    role: 'educator',
    specialization: 'Economics',
    institution: 'Test School',
    location: 'Jaipur'
  },
  {
    firstName: 'Neha',
    lastName: 'Gupta',
    email: 'neha.gupta@test.com',
    password: 'Educator@123',
    role: 'educator',
    specialization: 'Political Science',
    institution: 'Test School',
    location: 'Lucknow'
  }
];

async function seedAdminsAndEducators() {
  try {
    console.log('🌱 Starting Admin & Educator Seeder...');

    let adminCount = 0;
    let educatorCount = 0;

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

    // Seed Educators
    console.log('\n👨‍🏫 Seeding Educators...');
    for (const educatorData of educators) {
      const { email, password, role, firstName, lastName, specialization, institution, location } = educatorData;

      // Check if user already exists
      const existingUser = await AppUser.findOne({ email });
      if (existingUser) {
        console.log(`⏭️  Educator ${email} already exists, skipping...`);
        continue;
      }

      // Create AppUser (let beforeCreate lifecycle hash password)
      const appUser = await AppUser.create({
        email,
        password, // plain text, will be hashed by model
        emailVerified: true,
        authMethod: 'email',
        role: 'educator',
        status: 'active'
      }).fetch();

      console.log(`✅ Created Educator: ${firstName} ${lastName} (${specialization}) - ${email}`);
      educatorCount++;

      // TODO: If Educator/Educator model exists, create profile here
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

    console.log('\n✨ Admin & Educator seeding completed successfully!');
    console.log(`📊 Admins seeded: ${adminCount}`);
    console.log(`📊 Educators seeded: ${educatorCount}`);
    console.log(`📊 Total users seeded: ${adminCount + educatorCount}`);

  } catch (error) {
    console.error('❌ Error seeding admins and educators:', error);
    throw error;
  }
}

// Export for use in run-all-seeders
module.exports = seedAdminsAndEducators;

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
      await seedAdminsAndEducators();
      sails.lower();
      process.exit(0);
    } catch (error) {
      console.error('❌ Seeding failed:', error);
      sails.lower();
      process.exit(1);
    }
  });
}
