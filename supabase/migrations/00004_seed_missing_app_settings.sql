
INSERT INTO app_settings (key, value, description) VALUES
  ('app_tagline', 'Zambia''s Trusted Business Discovery Platform', 'Site tagline shown on homepage'),
  ('mtn_money_number', '', 'MTN Mobile Money number for receiving payments'),
  ('airtel_money_number', '', 'Airtel Money number for receiving payments'),
  ('bank_name', '', 'Bank name for direct bank transfers'),
  ('bank_account', '', 'Bank account number for direct transfers'),
  ('payment_instructions', 'Send payment to MTN/Airtel Money number above. Reference your shop name.', 'Instructions displayed to users making payments'),
  ('smtp_host', '', 'SMTP server host for sending emails'),
  ('smtp_port', '587', 'SMTP server port'),
  ('smtp_user', '', 'SMTP authentication username'),
  ('smtp_password', '', 'SMTP authentication password'),
  ('firebase_server_key', '', 'Firebase Cloud Messaging server key for push notifications'),
  ('google_maps_api_key', '', 'Google Maps API key for shop location maps'),
  ('cloudinary_cloud_name', '', 'Cloudinary cloud name for media storage'),
  ('cloudinary_api_key', '', 'Cloudinary API key for media uploads')
ON CONFLICT (key) DO NOTHING;
