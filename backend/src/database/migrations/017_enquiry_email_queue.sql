CREATE TABLE enquiry_email_queue (
    enquiry_id INTEGER PRIMARY KEY REFERENCES enquiries(id) ON DELETE CASCADE,
    attempts INTEGER NOT NULL DEFAULT 0,
    next_attempt INTEGER NOT NULL DEFAULT 0,
    sent_at TEXT,
    last_error TEXT
);

CREATE TRIGGER queue_new_enquiry_email AFTER INSERT ON enquiries
BEGIN
    INSERT INTO enquiry_email_queue (enquiry_id) VALUES (NEW.id);
END;
