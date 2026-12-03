DROP PROCEDURE IF EXISTS verify_frontend_demo;
DELIMITER $$
CREATE PROCEDURE verify_frontend_demo()
SQL SECURITY INVOKER
BEGIN
  IF (SELECT build_id FROM data_pack_metadata WHERE id=1)<>'DRONE-DATA-2.1.0-R6-20261109' THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Wrong data pack';
  END IF;

  IF (SELECT COUNT(*) FROM drones)<>5 OR (SELECT COUNT(*) FROM drone_components)<>70
      OR (SELECT COUNT(*) FROM missions WHERE is_current=1)<>5 OR (SELECT COUNT(*) FROM missions)<>5
      OR (SELECT COUNT(*) FROM waypoints)<>13 OR (SELECT COUNT(*) FROM flights)<>2
      OR (SELECT COUNT(*) FROM telemetry)<>5 OR (SELECT COUNT(*) FROM alerts)<>3
      OR (SELECT COUNT(*) FROM component_findings)<>1 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Frontend demo record counts do not match';
  END IF;

  IF EXISTS(SELECT 1 FROM waypoints WHERE mission_id IN (1,2,5)) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Preflight demo missions must not have waypoints';
  END IF;

  IF EXISTS(SELECT 1 FROM flights WHERE mission_id IN (1,2,5)) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='A mission without takeoff must not have a flight';
  END IF;

  IF EXISTS(SELECT 1 FROM missions WHERE is_current=1 AND status<>CASE id
      WHEN 1 THEN 'READY' WHEN 2 THEN 'WARNING' WHEN 3 THEN 'READY'
      WHEN 4 THEN 'COMPLETED' WHEN 5 THEN 'FAILED' END) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Mission demonstration roles do not match';
  END IF;

  IF EXISTS(SELECT 1 FROM drones WHERE battery_percent<>100) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Current drone batteries must be 100 percent';
  END IF;

  IF (SELECT COUNT(*) FROM drones WHERE status='OFFLINE')<>5
     OR (SELECT COUNT(*) FROM flights WHERE status IN ('FLYING','PAUSED','RETURNING'))<>0
     OR (SELECT COUNT(*) FROM flights WHERE id=15 AND flight_code='FLIGHT-003'
       AND drone_id=3 AND mission_id=3 AND status='READY'
       AND started_at IS NULL AND ended_at IS NULL
       AND duration_sec=0 AND distance_m=0 AND route_progress_percent=0)<>1
     OR EXISTS(SELECT 1 FROM telemetry WHERE flight_id=15)
     OR EXISTS(SELECT 1 FROM flight_events WHERE flight_id=15)
     OR (SELECT preflight_blocked FROM missions WHERE id=2)<>0
     OR (SELECT preflight_blocked FROM missions WHERE id=5)<>1 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Initial power and flight states do not agree';
  END IF;

  IF (SELECT COUNT(*) FROM flights WHERE ended_at IS NOT NULL)<>1
     OR EXISTS(SELECT 1 FROM flights WHERE ended_at IS NOT NULL AND
       (TIMESTAMPDIFF(SECOND,started_at,ended_at)<>duration_sec OR
        (result='SUCCESS' AND route_progress_percent<>100))) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Historical flight duration or progress is inconsistent';
  END IF;

  IF (SELECT COUNT(*) FROM flights
      WHERE flight_code='FLIGHT-004' AND drone_id=4 AND mission_id=4
        AND status='LANDED' AND result='SUCCESS'
        AND ended_at IS NOT NULL)<>1 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Completed mission and flight do not agree';
  END IF;

  IF (SELECT COUNT(*) FROM component_findings f JOIN alerts a ON a.id=f.alert_id
      JOIN drone_components c ON c.id=f.component_id JOIN demo_runs r ON r.id=f.run_id
      WHERE f.drone_id=2 AND f.mission_id=2 AND a.mission_id=f.mission_id
       AND a.component_id=f.component_id AND c.drone_id=f.drone_id AND r.component_id=f.component_id
       AND r.selected_fault=a.rule_code AND c.health_status=f.severity AND a.flight_id IS NULL)<>1 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Finding, alert and selected run fault disagree';
  END IF;

  IF (SELECT COUNT(*) FROM weather_checks WHERE mission_id=5 AND recommendation='UNSAFE'
      AND wind_speed_10m_mps>10 AND visibility_m<2000)<>1 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Weather incident measurements do not support the failure';
  END IF;

  SELECT 'PASS' AS verification, 'DRONE-DATA-2.1.0-R6-20261109' AS build_id;
END$$
DELIMITER ;
