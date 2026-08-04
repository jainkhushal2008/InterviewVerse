-- ============================================================================
-- Seed data
-- ============================================================================

insert into public.badges (code, name, description, icon, xp_reward) values
  ('first_interview', 'First Steps', 'Complete your first mock interview', 'footprints', 50),
  ('streak_7', 'Week Warrior', '7-day practice streak', 'flame', 100),
  ('streak_30', 'Consistency King', '30-day practice streak', 'trophy', 500),
  ('score_90', 'Top Performer', 'Score 90+ on an interview', 'star', 150),
  ('resume_polished', 'Resume Ready', 'Improve your resume ATS score above 80', 'file-check', 75),
  ('ten_interviews', 'Dedicated Practitioner', 'Complete 10 interviews', 'target', 200)
on conflict (code) do nothing;

insert into public.feature_flags (key, enabled, description, rollout_percentage) values
  ('voice_interview', true, 'Enable real-time voice interview mode', 100),
  ('video_interview', false, 'Enable video interview mode (architecture ready, model pending)', 0),
  ('razorpay_billing', true, 'Enable Razorpay as a payment option for INR users', 100),
  ('community_forum', true, 'Enable community discussion forum', 100),
  ('ai_coach_v2', false, 'Experimental AI coach with proactive nudges', 10)
on conflict (key) do nothing;

-- Starter global question bank (sample across categories — extend via admin panel)
insert into public.questions (type, category, role, difficulty, prompt, is_global) values
  ('behavioral','Software Engineering','Software Engineer','medium','Tell me about a time you disagreed with a teammate on a technical decision. How did you resolve it?', true),
  ('star','Software Engineering','Software Engineer','medium','Describe a project where you had to learn a new technology quickly to meet a deadline.', true),
  ('technical','Software Engineering','Backend Engineer','hard','How would you design a rate limiter for a public API handling 10,000 requests per second?', true),
  ('system_design','Software Engineering','Senior Engineer','expert','Design a URL shortening service like bit.ly. Walk me through your architecture.', true),
  ('coding','Software Engineering','Software Engineer','medium','Given an array of integers, find two numbers that add up to a target sum. Explain your approach before coding.', true),
  ('hr','HR','HR Generalist','easy','Why do you want to work in Human Resources?', true),
  ('case_study','Consulting','Consultant','hard','A retail client''s profits dropped 20% despite stable revenue. How would you diagnose the cause?', true),
  ('situational','Product Management','Product Manager','medium','A key stakeholder disagrees with your product roadmap priorities. How do you handle it?', true),
  ('behavioral','Marketing','Marketing Manager','medium','Tell me about a campaign that underperformed. What did you learn?', true),
  ('technical','Data Science','Data Scientist','hard','Explain the bias-variance tradeoff and how you would address overfitting in a production model.', true),
  ('hr','Banking','Banking Associate','easy','Why are you interested in a career in banking?', true),
  ('situational','UPSC','Civil Services Candidate','hard','A senior official asks you to bypass standard procedure for a politically influential person. What do you do?', true),
  ('behavioral','MBA','MBA Applicant','medium','Describe a leadership experience where you had to motivate a team through a setback.', true),
  ('hr','Visa Interviews','Student Visa Applicant','easy','Why did you choose to study in this particular country and university?', true),
  ('technical','Consulting','Case Interview','hard','Estimate the number of coffee shops in a city of 5 million people. Walk through your logic.', true)
on conflict do nothing;
