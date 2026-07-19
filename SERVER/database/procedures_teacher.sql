-- ==========================================================
-- SRAMS Teacher Performance Procedures
-- Database: PostgreSQL
-- Author: Sam Franco
-- ==========================================================

-- ==========================================================
-- INSERT TEACHER PERFORMANCE
-- ==========================================================

CREATE OR REPLACE PROCEDURE sp_create_teacher_performance(
    IN p_teacher_id UUID,
    IN p_academic_year_id UUID,
    IN p_term_id UUID,
    IN p_avg_student_marks NUMERIC(5,2),
    IN p_attendance_rate NUMERIC(5,2),
    IN p_completion_rate NUMERIC(5,2),
    IN p_rating VARCHAR(20),
    IN p_reviewed_by UUID
)
LANGUAGE plpgsql
AS $$
BEGIN

    INSERT INTO teacher_performance(
        teacher_id,
        academic_year_id,
        term_id,
        avg_student_marks,
        attendance_rate,
        completion_rate,
        rating,
        reviewed_by
    )
    VALUES(
        p_teacher_id,
        p_academic_year_id,
        p_term_id,
        p_avg_student_marks,
        p_attendance_rate,
        p_completion_rate,
        p_rating,
        p_reviewed_by
    );

END;
$$;



-- ==========================================================
-- UPDATE TEACHER PERFORMANCE
-- ==========================================================

CREATE OR REPLACE PROCEDURE sp_update_teacher_performance(
    IN p_id UUID,
    IN p_avg_student_marks NUMERIC(5,2),
    IN p_attendance_rate NUMERIC(5,2),
    IN p_completion_rate NUMERIC(5,2),
    IN p_rating VARCHAR(20),
    IN p_reviewed_by UUID
)
LANGUAGE plpgsql
AS $$
BEGIN

    UPDATE teacher_performance
    SET
        avg_student_marks = p_avg_student_marks,
        attendance_rate = p_attendance_rate,
        completion_rate = p_completion_rate,
        rating = p_rating,
        reviewed_by = p_reviewed_by
    WHERE id = p_id;

END;
$$;



-- ==========================================================
-- DELETE TEACHER PERFORMANCE
-- ==========================================================

CREATE OR REPLACE PROCEDURE sp_delete_teacher_performance(
    IN p_id UUID
)
LANGUAGE plpgsql
AS $$
BEGIN

    DELETE FROM teacher_performance
    WHERE id = p_id;

END;
$$;



-- ==========================================================
-- UPSERT PERFORMANCE
-- One record per Teacher + Academic Year + Term
-- ==========================================================

CREATE OR REPLACE PROCEDURE sp_save_teacher_performance(
    IN p_teacher_id UUID,
    IN p_academic_year_id UUID,
    IN p_term_id UUID,
    IN p_avg_student_marks NUMERIC(5,2),
    IN p_attendance_rate NUMERIC(5,2),
    IN p_completion_rate NUMERIC(5,2),
    IN p_rating VARCHAR(20),
    IN p_reviewed_by UUID
)
LANGUAGE plpgsql
AS $$
BEGIN

    IF EXISTS(
        SELECT 1
        FROM teacher_performance
        WHERE teacher_id = p_teacher_id
          AND academic_year_id = p_academic_year_id
          AND term_id = p_term_id
    ) THEN

        UPDATE teacher_performance
        SET
            avg_student_marks = p_avg_student_marks,
            attendance_rate = p_attendance_rate,
            completion_rate = p_completion_rate,
            rating = p_rating,
            reviewed_by = p_reviewed_by
        WHERE teacher_id = p_teacher_id
          AND academic_year_id = p_academic_year_id
          AND term_id = p_term_id;

    ELSE

        INSERT INTO teacher_performance(
            teacher_id,
            academic_year_id,
            term_id,
            avg_student_marks,
            attendance_rate,
            completion_rate,
            rating,
            reviewed_by
        )
        VALUES(
            p_teacher_id,
            p_academic_year_id,
            p_term_id,
            p_avg_student_marks,
            p_attendance_rate,
            p_completion_rate,
            p_rating,
            p_reviewed_by
        );

    END IF;

END;
$$;



-- ==========================================================
-- CALCULATE RATING AUTOMATICALLY
-- ==========================================================

CREATE OR REPLACE PROCEDURE sp_calculate_teacher_rating(
    IN p_teacher_id UUID,
    IN p_academic_year_id UUID,
    IN p_term_id UUID
)
LANGUAGE plpgsql
AS $$
DECLARE
    final_score NUMERIC;
    final_rating VARCHAR(20);
BEGIN

    SELECT
        (
            (avg_student_marks * 0.50) +
            (attendance_rate * 0.25) +
            (completion_rate * 0.25)
        )
    INTO final_score
    FROM teacher_performance
    WHERE teacher_id = p_teacher_id
      AND academic_year_id = p_academic_year_id
      AND term_id = p_term_id;

    IF final_score >= 90 THEN
        final_rating := 'Excellent';
    ELSIF final_score >= 80 THEN
        final_rating := 'Very Good';
    ELSIF final_score >= 70 THEN
        final_rating := 'Good';
    ELSIF final_score >= 60 THEN
        final_rating := 'Average';
    ELSE
        final_rating := 'Needs Improvement';
    END IF;

    UPDATE teacher_performance
    SET rating = final_rating
    WHERE teacher_id = p_teacher_id
      AND academic_year_id = p_academic_year_id
      AND term_id = p_term_id;

END;
$$;