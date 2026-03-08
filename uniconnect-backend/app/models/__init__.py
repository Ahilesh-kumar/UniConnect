# Import all models for easy access
from app.models.user import User
from app.models.institution import Institution
from app.models.event import Event, EventAttendee
from app.models.job import Job
from app.models.message import Message, Conversation
from app.models.career import CareerPath, UserCareerProgress
from app.models.grades import Course, StudentGrade, Assignment
from app.models.productivity import Goal, Note, Deadline
from app.models.forums import ForumTopic, ForumReply, TopicLike
from app.models.timetable import TimetableSlot
from app.models.networking import Mentor, StudyGroup, CoffeeChat
from app.models.profile import UserEducation, UserExperience

__all__ = [
    'User',
    'Institution',
    'Event',
    'EventAttendee',
    'Job',
    'Message',
    'Conversation',
    'CareerPath',
    'UserCareerProgress',
    'Course',
    'StudentGrade',
    'Assignment',
    'Goal',
    'Note',
    'Deadline',
    'ForumTopic',
    'ForumReply',
    'TopicLike',
    'TimetableSlot',
    'Mentor',
    'StudyGroup',
    'CoffeeChat',
    'UserEducation',
    'UserExperience'
]
