# Database Seeders

This folder contains seeder scripts to populate the database with test data.

## Available Seeders

### 1. Skill Matrix Seeder (`skill-matrix.seeder.js`)
Seeds grade-wise skill progression for topics. Defines what sub-topics and skills should be covered at each grade level (6-12).

**Currently includes:**
- **Algebra** progression across grades 6-12
- Sub-topics for each grade (e.g., Simple Equations → Quadratics → Polynomials)
- Learning objectives, prerequisites, and difficulty ranges
- Real-world applications and common misconceptions
- ~90% curriculum similarity across boards (CBSE, ICSE, IB, State)

### 2. Student Seeder (`student.seeder.js`)
Seeds 6 test students from grades 6-12:
- Aarav Sharma (Grade 6) - aarav.sharma@test.com
- Priya Patel (Grade 7) - priya.patel@test.com
- Rohan Kumar (Grade 8) - rohan.kumar@test.com
- Ananya Singh (Grade 9) - ananya.singh@test.com
- Arjun Reddy (Grade 10) - arjun.reddy@test.com
- Diya Verma (Grade 12) - diya.verma@test.com

**Password for all test accounts:** `Test@123`

## Usage

### Run All Seeders
```bash
npm run seed
# OR
node seeders/run-all-seeders.js
```

### Run Individual Seeders
```bash
# Seed skill matrix (do this first to create topics)
npm run seed:skills
# OR
node seeders/skill-matrix.seeder.js

# Seed students
npm run seed:students
# OR
node seeders/student.seeder.js
```

## Features

- ✅ **Idempotent**: Seeders check for existing data and skip duplicates
- ✅ **Independent**: Each seeder can run standalone
- ✅ **Automated**: run-all-seeders executes all seeders in alphabetical order
- ✅ **Safe**: Uses Sails ORM for data validation
- ✅ **Clear Logging**: Shows progress and results with emojis

## Adding New Seeders

1. Create a new file: `<name>.seeder.js`
2. Export an async function that performs the seeding
3. Add the standalone execution code (copy from student.seeder.js)
4. The seeder will automatically be picked up by run-all-seeders

### Template

```javascript
async function seedMyData() {
  try {
    console.log('🌱 Starting My Data Seeder...');
    
    // Your seeding logic here
    
    console.log('✨ Seeding completed!');
  } catch (error) {
    console.error('❌ Error seeding:', error);
    throw error;
  }
}

module.exports = seedMyData;

// Allow running independently
if (require.main === module) {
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
      await seedMyData();
      sails.lower();
      process.exit(0);
    } catch (error) {
      console.error('❌ Seeding failed:', error);
      sails.lower();
      process.exit(1);
    }
  });
}
```

## Notes

- Seeders are meant for **development/testing only**
- Do NOT run seeders in production
- Each seeder creates both AppUser and related profile records
- All passwords are hashed using bcrypt
- UUIDs are generated for all IDs
