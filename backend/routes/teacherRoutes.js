// ---------------------------------------------------------------- //
// GET /api/teacher/profile - Protected Route
// Returns teacher info for dashboard
// ---------------------------------------------------------------- //
// router.get('/profile', protect, asyncHandler(async (req, res) => {
//     // req.teacher is set by protect middleware
//     if (!req.teacher) {
//         return res.status(401).json({ message: 'Not authorized' });
//     }
//     res.json({ teacher: req.teacher });
// }));
// const express = require('express');
// const asyncHandler = require('express-async-handler');
// const Teacher = require('../models/Teacher');
// const Class = require('../models/class');
// const Student = require('../models/Student'); // Assuming you have a Student Model
// const Attendance = require('../models/Attendance');
// const generateToken = require('../utils/generateToken');
// const { protect } = require('../middleware/authMiddleware');

// const router = express.Router();

// // ---------------------------------------------------------------- //
// // 1. POST /api/teacher/login - Public Route
// // ---------------------------------------------------------------- //
// router.post('/login', asyncHandler(async (req, res) => {
//     const { username, password } = req.body;

//     const teacher = await Teacher.findOne({ username });

//     if (teacher && (await teacher.matchPassword(password))) {
//         res.json({
//             _id: teacher._id,
//             username: teacher.username,
//             name: `${teacher.firstName} ${teacher.lastName}`,
//             token: generateToken(teacher._id),
//         });
//     } else {
//         res.status(401);
//         throw new Error('Invalid username or password');
//     }
// }));

// // ---------------------------------------------------------------- //
// // 2. GET /api/teacher/classes - Protected Route
// //    (Fetches ONLY classes assigned to the logged-in teacher)
// // ---------------------------------------------------------------- //
// router.get('/classes', protect, asyncHandler(async (req, res) => {
//     // req.teacher is available from the 'protect' middleware
//     const teacherId = req.teacher._id;

//     // Data Scoping: Find all classes where the 'teacher' field matches the logged-in teacher's ID
//     const classes = await Class.find({ teacher: teacherId }).select('name subject semester branch');

//     res.json({ classes });
// }));

// // ---------------------------------------------------------------- //
// // 3. GET /api/teacher/class/:classId/students - Protected Route
// //    (Fetches students for a specific class, ensuring teacher is assigned)
// // ---------------------------------------------------------------- //
// router.get('/class/:classId/students', protect, asyncHandler(async (req, res) => {
//     const { classId } = req.params;
//     const teacherId = req.teacher._id;

//     // Authorization Check: Find the class AND ensure the logged-in teacher is assigned to it
//     const classData = await Class.findOne({ _id: classId, teacher: teacherId }).populate('students');

//     if (!classData) {
//         res.status(403);
//         throw new Error('Access Denied: Class not found or not assigned to this teacher');
//     }

//     // Return the list of students (populated)
//     res.json({ students: classData.students });
// }));

// // ---------------------------------------------------------------- //
// // 4. POST /api/teacher/attendance - Protected Route
// //    (Marks attendance for a student)
// // ---------------------------------------------------------------- //
// router.post('/attendance', protect, asyncHandler(async (req, res) => {
//     const { studentId, classId, date, status } = req.body;
//     const teacherId = req.teacher._id;

//     // Input Validation
//     if (!studentId || !classId || !date || !status || !['Present', 'Absent'].includes(status)) {
//         res.status(400);
//         throw new Error('Invalid data provided for attendance.');
//     }

//     // Authorization Check (Crucial): Ensure the teacher is authorized to mark this class
//     const classCheck = await Class.findOne({ _id: classId, teacher: teacherId });
//     if (!classCheck) {
//         res.status(403);
//         throw new Error('Access Denied: Cannot mark attendance for an unassigned class.');
//     }

//     // Convert date to start of day to ensure unique index works correctly
//     const attendanceDate = new Date(date);
//     attendanceDate.setHours(0, 0, 0, 0);

//     // Fetch student info for name fields
//     const studentDoc = await Student.findById(studentId);
//     console.log('studentDoc:', studentDoc);
//     // Always set name fields on upsert and update
//     const updateFields = {
//         status,
//         markedBy: teacherId,
//         student: studentId,
//         class: classId,
//         date: attendanceDate,
//         studentFirstName: studentDoc ? studentDoc.firstName : '',
//         studentLastName: studentDoc ? studentDoc.lastName : ''
//     };
//     console.log('updateFields:', updateFields);
//     const attendanceRecord = await Attendance.findOneAndUpdate(
//         {
//             student: studentId,
//             class: classId,
//             date: attendanceDate // Use the unique index fields
//         },
//         { $set: updateFields },
//         {
//             new: true,
//             upsert: true,
//             setDefaultsOnInsert: true
//         }
//     );

//     res.status(200).json({ 
//         message: 'Attendance recorded successfully', 
//         attendanceId: attendanceRecord._id,
//         status: attendanceRecord.status,
//         debugStudent: studentDoc,
//         debugUpdateFields: updateFields
//     });
// }));

// // ---------------------------------------------------------------- //
// // 5. GET /api/teacher/attendance/:classId/:date - Protected Route
// //    (Fetches attendance records for a specific class and date)
// // ---------------------------------------------------------------- //
// router.get('/attendance/:classId/:date', protect, asyncHandler(async (req, res) => {
//     const { classId, date } = req.params;
//     const teacherId = req.teacher._id;

//     // Check teacher is assigned to class
//     const classCheck = await Class.findOne({ _id: classId, teacher: teacherId });
//     if (!classCheck) {
//         res.status(403);
//         throw new Error('Access Denied');
//     }

//     // Find attendance for the class and date
//     const attendanceRecords = await Attendance.find({ class: classId, date: new Date(date) }).populate('student');
//     res.json({ attendance: attendanceRecords });
// }));

// module.exports = router;




// C:\minor\backend\routes\teacherRoutes.js

const express = require('express');
const asyncHandler = require('express-async-handler');
const Teacher = require('../models/Teacher');
const Class = require('../models/class');
const Student = require('../models/Student'); // Assuming you have a Student Model
const Attendance = require('../models/Attendance');
const generateToken = require('../utils/generateToken');
const { protect } = require('../models/authMiddleware');

// ➡️ CORRECTED: Initialize the router right after imports ⬅️
const router = express.Router();

// ---------------------------------------------------------------- //
// 1. GET /api/teacher/profile - Protected Route
// ---------------------------------------------------------------- //
router.get('/profile', protect, asyncHandler(async (req, res) => {
    // req.teacher is set by protect middleware
    if (!req.teacher) {
        // This check is often redundant if 'protect' works, but it's a good safety measure.
        return res.status(401).json({ message: 'Not authorized' });
    }
    // Return the teacher object attached by the middleware
    res.json({ teacher: req.teacher });
}));

// ---------------------------------------------------------------- //
// 2. POST /api/teacher/login - Public Route
// ---------------------------------------------------------------- //
router.post('/login', asyncHandler(async (req, res) => {
    const { username, password } = req.body;

    const teacher = await Teacher.findOne({ username });

    if (teacher && (await teacher.matchPassword(password))) {
        res.json({
            _id: teacher._id,
            username: teacher.username,
            name: `${teacher.firstName} ${teacher.lastName}`,
            token: generateToken(teacher._id),
        });
    } else {
        res.status(401);
        throw new Error('Invalid username or password');
    }
}));

// ---------------------------------------------------------------- //
// 3. GET /api/teacher/classes - Protected Route
//    (Fetches ONLY classes assigned to the logged-in teacher)
// ---------------------------------------------------------------- //
router.get('/classes', protect, asyncHandler(async (req, res) => {
    // req.teacher is available from the 'protect' middleware
    const teacherId = req.teacher._id;

    // Data Scoping: Find all classes where the 'teacher' field matches the logged-in teacher's ID
    const classes = await Class.find({ teacher: teacherId }).select('name subject semester branch');

    res.json({ classes });
}));

// ---------------------------------------------------------------- //
// 4. GET /api/teacher/class/:classId/students - Protected Route
//    (Fetches students for a specific class, ensuring teacher is assigned)
// ---------------------------------------------------------------- //
router.get('/class/:classId/students', protect, asyncHandler(async (req, res) => {
    const { classId } = req.params;
    const teacherId = req.teacher._id;

    // Authorization Check: Find the class AND ensure the logged-in teacher is assigned to it
    // NOTE: If 'students' is an array of student IDs on the Class model, .populate('students') is correct.
    const classData = await Class.findOne({ _id: classId, teacher: teacherId }).populate('students');

    if (!classData) {
        res.status(403);
        throw new Error('Access Denied: Class not found or not assigned to this teacher');
    }

    // Return the list of students (populated)
    res.json({ students: classData.students });
}));

// ---------------------------------------------------------------- //
// 5. POST /api/teacher/attendance - Protected Route
//    (Marks attendance for a student)
// ---------------------------------------------------------------- //
router.post('/attendance', protect, asyncHandler(async (req, res) => {
    const { studentId, classId, date, status } = req.body;
    const teacherId = req.teacher._id;

    // Input Validation
    if (!studentId || !classId || !date || !status || !['Present', 'Absent'].includes(status)) {
        res.status(400);
        throw new Error('Invalid data provided for attendance.');
    }

    // Authorization Check (Crucial): Ensure the teacher is authorized to mark this class
    const classCheck = await Class.findOne({ _id: classId, teacher: teacherId });
    if (!classCheck) {
        res.status(403);
        throw new Error('Access Denied: Cannot mark attendance for an unassigned class.');
    }

    // Convert date to start of day to ensure unique index works correctly
    const attendanceDate = new Date(date);
    attendanceDate.setHours(0, 0, 0, 0);

    // Fetch student info for name fields
    const studentDoc = await Student.findById(studentId);
    
    if (!studentDoc) {
        res.status(404);
        throw new Error('Student not found.');
    }

    // Always set name fields on upsert and update
    const updateFields = {
        status,
        markedBy: teacherId,
        student: studentId,
        class: classId,
        date: attendanceDate,
        studentFirstName: studentDoc.firstName,
        studentLastName: studentDoc.lastName
    };
    
    // Find or create the attendance record
    const attendanceRecord = await Attendance.findOneAndUpdate(
        {
            student: studentId,
            class: classId,
            date: attendanceDate // Use the unique index fields
        },
        { $set: updateFields },
        {
            new: true,
            upsert: true,
            setDefaultsOnInsert: true
        }
    );

    res.status(200).json({ 
        message: 'Attendance recorded successfully', 
        attendanceId: attendanceRecord._id,
        status: attendanceRecord.status,
    });
}));

// ---------------------------------------------------------------- //
// 6. GET /api/teacher/attendance/:classId/:date - Protected Route
//    (Fetches attendance records for a specific class and date)
// ---------------------------------------------------------------- //
router.get('/attendance/:classId/:date', protect, asyncHandler(async (req, res) => {
    const { classId, date } = req.params;
    const teacherId = req.teacher._id;

    // Check teacher is assigned to class
    const classCheck = await Class.findOne({ _id: classId, teacher: teacherId });
    if (!classCheck) {
        res.status(403);
        throw new Error('Access Denied: Class not found or not assigned to this teacher.');
    }
    
    // Prepare the date for querying (start of the day)
    const queryDate = new Date(date);
    queryDate.setHours(0, 0, 0, 0);

    // Find attendance for the class and date
    // Note: Ensure the 'date' field in the Attendance model is indexed for performance
    const attendanceRecords = await Attendance.find({ class: classId, date: queryDate }).populate('student');
    res.json({ attendance: attendanceRecords });
}));

module.exports = router;