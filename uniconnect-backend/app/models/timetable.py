from app import db

class TimetableSlot(db.Model):
    __tablename__ = 'timetable_slots'

    id = db.Column(db.Integer, primary_key=True)
    class_id = db.Column(db.String(50), nullable=False) # e.g. "CS_3rd_A"
    day = db.Column(db.String(20), nullable=False) # Monday, Tuesday...
    time = db.Column(db.String(20), nullable=False) # 09:00 AM
    subject = db.Column(db.String(100), nullable=False)
    teacher = db.Column(db.String(100))
    room = db.Column(db.String(50))
    color = db.Column(db.String(20))

    def to_dict(self):
        return {
            'id': self.id,
            'class_id': self.class_id,
            'day': self.day,
            'time': self.time,
            'subject': self.subject,
            'teacher': self.teacher,
            'room': self.room,
            'color': self.color
        }
