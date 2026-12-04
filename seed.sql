-- Nội dung luyện tập MÔ PHỎNG, không phải đề IELTS chính thức.
with t as(insert into listening_tests(title,description,difficulty,category,total_questions,duration,is_published) values('Practice Set 1 (simulated)','Simulated practice content - not an official IELTS test','beginner','Part 1',4,10,true) returning id),
p as(insert into listening_parts(test_id,part_number,title,transcript,instructions) select id,1,'Part 1: Social conversation','Receptionist: Good morning, City Library. Caller: Hi, I would like to join. Receptionist: Sure. Your name? Caller: Anna Brown, that is B-R-O-W-N. Receptionist: Phone number? Caller: 0412 555 908. Receptionist: Collect your card from the library desk... sorry, from reception, on Friday. Caller: Great, the membership is twelve pounds, right? Receptionist: Actually it is fifteen pounds.','Write NO MORE THAN TWO WORDS AND/OR A NUMBER.' from t returning id)
insert into questions(part_id,question_number,question_type,question_text,options,correct_answer,explanation) select id,n,ty,q,o::jsonb,a,e from p,(values
(1,'form','Surname: ____',null,'Brown','The speaker spells B-R-O-W-N.'),
(2,'form','Phone: ____',null,'0412 555 908|0412555908','Number is said in groups.'),
(3,'mcq','Where to collect the card?','["Library desk","Reception","Cafe"]','Reception','Correction trap: speaker self-corrects from library desk to reception.'),
(4,'form','Membership fee: £____',null,'15|fifteen','Distractor: twelve is corrected to fifteen.')) v(n,ty,q,o,a,e);
