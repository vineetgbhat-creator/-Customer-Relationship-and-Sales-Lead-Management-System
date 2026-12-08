-- =====================================================================
--  CRM / Sales Lead Management  -  MySQL 8 (InnoDB) schema + sample data
--  Run:  mysql -u <user> -p < schema.sql
-- =====================================================================
CREATE DATABASE IF NOT EXISTS crm_db CHARACTER SET utf8mb4;
USE crm_db;

DROP TABLE IF EXISTS activity;
DROP TABLE IF EXISTS opportunity;
DROP TABLE IF EXISTS sales_lead;
DROP TABLE IF EXISTS contact;
DROP TABLE IF EXISTS company;

CREATE TABLE company (
  company_id    BIGINT AUTO_INCREMENT PRIMARY KEY,
  company_name  VARCHAR(100) NOT NULL,
  industry      VARCHAR(60),
  website       VARCHAR(120),
  city          VARCHAR(60),
  phone         VARCHAR(15),
  status        VARCHAR(15) NOT NULL DEFAULT 'ACTIVE',
  CONSTRAINT uk_company_name UNIQUE (company_name)
) ENGINE=InnoDB;

CREATE TABLE contact (
  contact_id   BIGINT AUTO_INCREMENT PRIMARY KEY,
  company_id   BIGINT NOT NULL,
  first_name   VARCHAR(50) NOT NULL,
  last_name    VARCHAR(50) NOT NULL,
  designation  VARCHAR(60),
  email        VARCHAR(100) NOT NULL,
  phone        VARCHAR(15),
  CONSTRAINT uk_contact_email UNIQUE (email),
  CONSTRAINT fk_contact_company FOREIGN KEY (company_id) REFERENCES company(company_id)
) ENGINE=InnoDB;

CREATE TABLE sales_lead (               -- "lead" is a reserved word in MySQL 8
  lead_id       BIGINT AUTO_INCREMENT PRIMARY KEY,
  lead_source   VARCHAR(50) NOT NULL,
  company_id    BIGINT NOT NULL,
  contact_id    BIGINT NULL,            -- optional relationship
  assigned_to   VARCHAR(60) NOT NULL,
  created_date  DATE NOT NULL,
  status        VARCHAR(15) NOT NULL DEFAULT 'NEW',
  rating        VARCHAR(10) NOT NULL DEFAULT 'WARM',
  notes         VARCHAR(500),
  CONSTRAINT fk_lead_company FOREIGN KEY (company_id) REFERENCES company(company_id),
  CONSTRAINT fk_lead_contact FOREIGN KEY (contact_id) REFERENCES contact(contact_id)
) ENGINE=InnoDB;

CREATE TABLE activity (
  activity_id     BIGINT AUTO_INCREMENT PRIMARY KEY,
  lead_id         BIGINT NOT NULL,
  activity_type   VARCHAR(15) NOT NULL,
  subject         VARCHAR(120) NOT NULL,
  due_date        DATE NOT NULL,
  completed_date  DATE NULL,
  outcome         VARCHAR(200),
  notes           VARCHAR(500),
  CONSTRAINT fk_activity_lead FOREIGN KEY (lead_id) REFERENCES sales_lead(lead_id)
) ENGINE=InnoDB;

CREATE TABLE opportunity (
  opportunity_id      BIGINT AUTO_INCREMENT PRIMARY KEY,
  lead_id             BIGINT NOT NULL,
  opportunity_name    VARCHAR(120) NOT NULL,
  estimated_value     DECIMAL(15,2) NOT NULL,
  expected_close_date DATE NOT NULL,
  stage               VARCHAR(15) NOT NULL DEFAULT 'PROSPECTING',
  probability         INT NOT NULL,
  CONSTRAINT fk_opportunity_lead FOREIGN KEY (lead_id) REFERENCES sales_lead(lead_id),
  CONSTRAINT chk_opp_value CHECK (estimated_value > 0),
  CONSTRAINT chk_opp_prob  CHECK (probability BETWEEN 0 AND 100)
) ENGINE=InnoDB;

-- ------------------------- sample data -------------------------
INSERT INTO company (company_name, industry, website, city, phone, status) VALUES
 ('Infosys Solutions Pvt Ltd','IT Services','www.infosyssolutions.com','Bengaluru','8023456789','ACTIVE'),
 ('Sunrise Textiles','Manufacturing','www.sunrisetextiles.in','Coimbatore','4222334455','ACTIVE'),
 ('GreenLeaf Foods','Food & Beverage','www.greenleaffoods.in','Chennai','4428765432','ACTIVE'),
 ('BlueWave Logistics','Logistics','www.bluewavelogistics.in','Mumbai','2266778899','ACTIVE'),
 ('Orbit Retail','Retail','www.orbitretail.in','Hyderabad','4011223344','INACTIVE');

INSERT INTO contact (company_id, first_name, last_name, designation, email, phone) VALUES
 (1,'Ananya','Rao','IT Head','ananya.rao@infosyssolutions.com','9876543210'),
 (1,'Karthik','Menon','Procurement Manager','karthik.menon@infosyssolutions.com','9876501234'),
 (2,'Meera','Iyer','Operations Director','meera.iyer@sunrisetextiles.in','9845012345'),
 (3,'Rahul','Verma','Purchase Lead','rahul.verma@greenleaffoods.in','9812345670'),
 (4,'Sneha','Kulkarni','Logistics Manager','sneha.k@bluewavelogistics.in','9890011223');

INSERT INTO sales_lead (lead_source, company_id, contact_id, assigned_to, created_date, status, rating, notes) VALUES
 ('Website Enquiry',1,1,'Priya Sharma',CURDATE() - INTERVAL 20 DAY,'QUALIFIED','HOT','Needs CRM for 150 users'),
 ('Trade Show',2,3,'Arjun Nair',CURDATE() - INTERVAL 15 DAY,'CONTACTED','WARM','Met at Textile Expo'),
 ('Referral',3,4,'Priya Sharma',CURDATE() - INTERVAL 10 DAY,'NEW','WARM','Referred by existing client'),
 ('Cold Call',4,5,'Arjun Nair',CURDATE() - INTERVAL 8 DAY,'QUALIFIED','HOT','Fleet tracking requirement'),
 ('LinkedIn',1,2,'Priya Sharma',CURDATE() - INTERVAL 5 DAY,'LOST','COLD','Budget frozen');

INSERT INTO activity (lead_id, activity_type, subject, due_date, completed_date, outcome, notes) VALUES
 (1,'CALL','Discovery call',CURDATE() - INTERVAL 15 DAY,CURDATE() - INTERVAL 15 DAY,'Requirements gathered','150 user licences'),
 (1,'MEETING','Product demo',CURDATE() + INTERVAL 2 DAY,NULL,NULL,'Demo to IT team'),
 (2,'FOLLOW_UP','Send catalogue',CURDATE() - INTERVAL 2 DAY,NULL,NULL,'Overdue follow-up'),
 (4,'CALL','Pricing discussion',CURDATE() + INTERVAL 4 DAY,NULL,NULL,NULL),
 (3,'EMAIL','Intro email',CURDATE() + INTERVAL 1 DAY,NULL,NULL,NULL);

INSERT INTO opportunity (lead_id, opportunity_name, estimated_value, expected_close_date, stage, probability) VALUES
 (1,'Infosys CRM Rollout',1250000.00,CURDATE() + INTERVAL 30 DAY,'PROPOSAL',50),
 (4,'BlueWave Fleet Tracking',680000.00,CURDATE() + INTERVAL 45 DAY,'NEGOTIATION',70);
