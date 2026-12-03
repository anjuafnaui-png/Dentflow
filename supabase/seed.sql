-- DentFlow · first clinic + first invite.
-- Change the clinic name and the email, then run in Supabase → SQL Editor.
-- The person with this email can then sign up / sign in and will land in onboarding
-- with Role and Email shown as "Locked".
with c as (
  insert into public.clinics (name) values ('Smile Care Clinic') returning id
)
insert into public.invites (email, clinic_id, role)
select lower('receptionist@yourclinic.com'), id, 'Receptionist' from c;
