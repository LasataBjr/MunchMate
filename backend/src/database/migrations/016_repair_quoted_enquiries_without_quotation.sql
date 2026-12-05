UPDATE enquiries
SET status = 'reviewing', updated_at = CURRENT_TIMESTAMP
WHERE status = 'quoted'
  AND NOT EXISTS (SELECT 1 FROM quotations WHERE enquiry_id = enquiries.id);
