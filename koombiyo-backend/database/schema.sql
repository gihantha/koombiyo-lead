-- Drop and recreate database
DROP DATABASE IF EXISTS koombiyo_leads;
CREATE DATABASE IF NOT EXISTS koombiyo_leads
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE koombiyo_leads;

-- Sellers table
CREATE TABLE sellers (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  name            VARCHAR(150) NOT NULL,
  platform        ENUM('Facebook','TikTok','Instagram') NOT NULL,
  followers       INT NOT NULL DEFAULT 0,
  engagement_rate DECIMAL(8,2) NOT NULL DEFAULT 0,
  contact_info    VARCHAR(200),
  score           TINYINT NOT NULL DEFAULT 0,
  status          ENUM('New','Contacted','Converted') NOT NULL DEFAULT 'New',
  created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_platform (platform),
  INDEX idx_score (score),
  INDEX idx_status (status)
) ENGINE=InnoDB;

-- Posts table
CREATE TABLE posts (
  id                INT AUTO_INCREMENT PRIMARY KEY,
  seller_id         INT NOT NULL,
  content           TEXT,
  keywords_detected JSON,
  created_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (seller_id) REFERENCES sellers(id) ON DELETE CASCADE,
  INDEX idx_seller_id (seller_id)
) ENGINE=InnoDB;

-- Insert sample data
INSERT INTO sellers (name, platform, followers, engagement_rate, contact_info, score, status) VALUES
('Nimali Perera', 'Facebook', 12500, 156.50, 'nimali@example.com', 7, 'New'),
('Kamal Silva', 'TikTok', 8900, 210.00, 'kamal@example.com', 7, 'Contacted'),
('Priyani Fernando', 'Instagram', 3400, 85.30, 'priyani@example.com', 0, 'New'),
('Ruwan Wijesinghe', 'Facebook', 6700, 120.00, 'ruwan@example.com', 4, 'Converted'),
('Dilani Perera', 'TikTok', 22000, 340.00, 'dilani@example.com', 7, 'New');

INSERT INTO posts (seller_id, content, keywords_detected) VALUES
(1, 'Cash on delivery available island wide! DM to buy now.', JSON_ARRAY('cash on delivery', 'island wide delivery', 'dm to buy')),
(2, 'Free delivery for first 50 customers. WhatsApp to order!', JSON_ARRAY('free delivery', 'whatsapp to order')),
(3, 'New collection just arrived! Check out our latest designs.', JSON_ARRAY()),
(4, 'Delivery available anywhere in Sri Lanka. COD accepted.', JSON_ARRAY('delivery available', 'cod')),
(5, 'Same day delivery in Colombo. Inbox to order now!', JSON_ARRAY('same day delivery', 'inbox to order'));

-- Scraping logs table
CREATE TABLE IF NOT EXISTS scraping_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  platform VARCHAR(50) NOT NULL,
  keyword VARCHAR(200),
  status ENUM('running', 'completed', 'failed') DEFAULT 'running',
  started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP NULL,
  output TEXT,
  error TEXT,
  INDEX idx_platform (platform),
  INDEX idx_status (status)
) ENGINE=InnoDB;

-- Scraping keywords table
CREATE TABLE IF NOT EXISTS scraping_keywords (
  id INT AUTO_INCREMENT PRIMARY KEY,
  platform VARCHAR(50) NOT NULL,
  keyword VARCHAR(200) NOT NULL,
  active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_keyword_platform (platform, keyword)
) ENGINE=InnoDB;

-- Add social_media_url column to sellers table
ALTER TABLE sellers ADD COLUMN social_media_url VARCHAR(500) AFTER contact_info;
ALTER TABLE sellers ADD INDEX idx_social_url (social_media_url(255));

-- Insert default keywords
INSERT INTO scraping_keywords (platform, keyword) VALUES
('Instagram', 'srilankaboutique'),
('Instagram', 'colombofashion'),
('Instagram', 'lkfashion'),
('Instagram', 'sareeshop'),
('Facebook', 'sri lanka boutique'),
('Facebook', 'colombo fashion store'),
('Facebook', 'online boutique sri lanka'),
('TikTok', 'srilankafashion'),
('TikTok', 'colombostyle');