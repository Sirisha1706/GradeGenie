/**
 * MongoDB Schema & Collection Migration Outline (M32 AI Grader)
 * 
 * Since MongoDB is schemaless, this file documents the logical schema, indexes,
 * and collection validation schemas to easily validate and recreate the database structure.
 */

// 1. Connection & DB Initialization (Using mongosh / Mongo Shell)
db = db.getSiblingDB('m32-grader');

// 2. Collection: Users
db.createCollection('users', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['email', 'passwordHash', 'name'],
      properties: {
        email: {
          bsonType: 'string',
          description: 'Unique email address of the educator'
        },
        passwordHash: {
          bsonType: 'string',
          description: 'Bcrypt/Bun hashed password'
        },
        name: {
          bsonType: 'string',
          description: 'Full name of the educator'
        },
        createdAt: {
          bsonType: 'date'
        }
      }
    }
  }
});
db.users.createIndex({ "email": 1 }, { unique: true });

// 3. Collection: Assignments
db.createCollection('assignments', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['creatorId', 'title', 'description', 'rubric'],
      properties: {
        creatorId: {
          bsonType: 'objectId',
          description: 'Reference to User who created this assignment'
        },
        title: {
          bsonType: 'string',
          description: 'Assignment title'
        },
        description: {
          bsonType: 'string',
          description: 'Assignment description and instructions used for AI relevance filtering'
        },
        rubric: {
          bsonType: 'array',
          items: {
            bsonType: 'object',
            required: ['criteriaName', 'maxPoints', 'description'],
            properties: {
              criteriaName: { bsonType: 'string' },
              maxPoints: { bsonType: 'double' },
              description: { bsonType: 'string' }
            }
          }
        },
        createdAt: {
          bsonType: 'date'
        }
      }
    }
  }
});
db.assignments.createIndex({ "creatorId": 1 });

// 4. Collection: Submissions
db.createCollection('submissions', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['assignmentId', 'studentName', 'content', 'originalFile', 'status'],
      properties: {
        assignmentId: {
          bsonType: 'objectId',
          description: 'Reference to Assignment'
        },
        studentName: {
          bsonType: 'string',
          description: 'Inferred student name from document filename'
        },
        content: {
          bsonType: 'string',
          description: 'Parsed plain text content of the submission'
        },
        originalFile: {
          bsonType: 'string',
          description: 'Stored filename under backend uploads/'
        },
        status: {
          enum: ['pending', 'grading', 'graded', 'rejected'],
          description: 'Current evaluation lifecycle state'
        },
        isRelevant: {
          bsonType: 'bool',
          description: 'Relevance flag computed by AI relevance filter'
        },
        gradingResult: {
          bsonType: 'object',
          required: ['totalScore', 'maxScore', 'overallComments', 'criteriaScores', 'inlineComments'],
          properties: {
            totalScore: { bsonType: 'double' },
            maxScore: { bsonType: 'double' },
            overallComments: { bsonType: 'string' },
            criteriaScores: {
              bsonType: 'array',
              items: {
                bsonType: 'object',
                required: ['criteriaName', 'score', 'comment'],
                properties: {
                  criteriaName: { bsonType: 'string' },
                  score: { bsonType: 'double' },
                  comment: { bsonType: 'string' }
                }
              }
            },
            inlineComments: {
              bsonType: 'array',
              items: {
                bsonType: 'object',
                required: ['line', 'text', 'type'],
                properties: {
                  line: { bsonType: 'int' },
                  text: { bsonType: 'string' },
                  type: { enum: ['error', 'warning', 'praise', 'suggestion'] }
                }
              }
            }
          }
        },
        createdAt: {
          bsonType: 'date'
        }
      }
    }
  }
});
db.submissions.createIndex({ "assignmentId": 1 });
db.submissions.createIndex({ "assignmentId": 1, "status": 1 });

print("M32 AI Grader database schema collections and indexes initialized successfully.");
