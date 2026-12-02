CREATE OR REPLACE VIEW room_block_state AS
WITH campus_clock AS (
    SELECT CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Hong_Kong' AS local_now
),
blocks AS (
    SELECT r.id AS room_id, d.day::date AS block_date, h.hour, make_time(h.hour, 0, 0) AS block_start
    FROM rooms r
    CROSS JOIN campus_clock
    CROSS JOIN LATERAL generate_series(local_now::date, local_now::date + 30, interval '1 day') d(day)
    CROSS JOIN (SELECT generate_series(8, 21) AS hour) h
),
effective_updates AS (
    SELECT room_id, slot_date, start_time, end_time, change_type
    FROM room_updates
    CROSS JOIN campus_clock
    WHERE active
      AND (expires_at IS NULL OR expires_at >= local_now)
)
SELECT b.room_id, b.block_date, b.hour,
    CASE
        WHEN EXISTS (
            SELECT 1 FROM class_slots c
            WHERE c.room_id = b.room_id
              AND c.day_of_week = EXTRACT(ISODOW FROM b.block_date)::int
              AND c.start_time <= b.block_start AND c.end_time > b.block_start
        ) THEN 'school'
        WHEN EXISTS (
            SELECT 1 FROM effective_updates u
            WHERE u.room_id = b.room_id AND u.slot_date = b.block_date
              AND u.change_type = 'USE'
              AND u.start_time <= b.block_start AND u.end_time > b.block_start
        ) AND NOT EXISTS (
            SELECT 1 FROM effective_updates u
            WHERE u.room_id = b.room_id AND u.slot_date = b.block_date
              AND u.change_type = 'RELEASE'
              AND u.start_time <= b.block_start AND u.end_time > b.block_start
        ) THEN 'admin'
        ELSE 'free'
    END AS state
FROM blocks b;
