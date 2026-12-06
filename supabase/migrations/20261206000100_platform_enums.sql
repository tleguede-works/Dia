-- T-20 · Extensions, schémas, droits de base et enums.
-- Tous les enums portent toutes leurs valeurs (D.2), celles de v1 à v3 comprises ;
-- le code MVP n'utilise que les valeurs marquées MVP.

create extension if not exists btree_gist with schema extensions;
create extension if not exists pgcrypto with schema extensions;

create schema if not exists private;
create schema if not exists public_api;

-- Aucun GRANT à anon sur une table (TRA-02, TRA-03) : on retire les droits par défaut de Supabase.
revoke all on all tables in schema public from anon;
revoke all on all sequences in schema public from anon;
revoke all on all functions in schema public from anon;
alter default privileges in schema public revoke all on tables from anon;
alter default privileges in schema public revoke all on sequences from anon;
alter default privileges in schema public revoke all on functions from anon;

revoke all on schema private from public;
grant usage on schema private to authenticated, service_role;
revoke all on schema public_api from public;
grant usage on schema public_api to anon, authenticated, service_role;

create type public.agency_status as enum ('active', 'suspended');
create type public.domain_kind as enum ('subdomain', 'custom');
create type public.domain_status as enum ('pending', 'active', 'error');
create type public.visit_booking_mode as enum ('contact_only', 'on_request', 'slots');
create type public.late_policy as enum ('keep', 'refund');
create type public.permission_scope as enum ('own', 'all');
create type public.invitation_kind as enum ('member', 'owner');
create type public.transaction_type as enum ('rent', 'sale');
create type public.price_period as enum ('month', 'year', 'once');
create type public.commission_kind as enum ('none', 'months', 'percent', 'amount');
create type public.property_status as enum (
  'draft', 'published', 'reserved', 'rented', 'sold', 'archived',
  'pending_review', 'changes_requested', 'rejected'
);
create type public.feature_value_type as enum ('bool', 'number', 'text');
create type public.feature_category as enum ('interior', 'exterior', 'security', 'documents');
create type public.inquiry_kind as enum ('information', 'visit_request');
create type public.inquiry_status as enum ('new', 'qualified', 'converted', 'refused', 'closed');
create type public.inquiry_source as enum ('web_form', 'phone', 'walk_in', 'whatsapp');
create type public.day_period as enum ('morning', 'afternoon', 'any');
create type public.contact_stage as enum (
  'new', 'visit_scheduled', 'visited', 'negotiating', 'won', 'lost'
);
create type public.consent_source as enum ('web_form', 'oral', 'account');
create type public.contact_event_type as enum ('note', 'name_change', 'stage_change', 'anonymized');
create type public.visit_status as enum (
  'assigned', 'to_reassign', 'done', 'no_show', 'cancelled',
  'pending_payment', 'confirmed', 'expired'
);
create type public.visit_booked_by as enum ('member', 'visitor');
create type public.cancelled_by as enum ('visitor', 'agency', 'system');
create type public.cancel_reason as enum (
  'visitor_request', 'visitor_late', 'agency', 'agent_absent',
  'property_unavailable', 'payment_expired', 'other'
);
create type public.payment_status as enum (
  'pending', 'paid', 'failed', 'expired', 'refund_due', 'refunded'
);
create type public.payment_mode as enum ('sandbox', 'live');
create type public.report_interest as enum ('high', 'medium', 'low');
create type public.report_objection as enum ('price', 'condition', 'location', 'terms', 'other');
create type public.report_next_step as enum ('second_visit', 'negotiation', 'application', 'abandon');
create type public.notification_channel as enum ('in_app', 'email', 'sms', 'web_push');
create type public.notification_status as enum ('queued', 'sent', 'failed');
create type public.legal_text_kind as enum ('legal_notice', 'privacy', 'terms');
create type public.stat_kind as enum ('view', 'inquiry', 'whatsapp_click');
