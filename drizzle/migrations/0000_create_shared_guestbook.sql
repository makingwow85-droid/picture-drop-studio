CREATE TABLE public.guestbook_signatures (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  display_name text NOT NULL,
  signature_data text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.guestbook_signatures TO anon, authenticated;
GRANT ALL ON public.guestbook_signatures TO service_role;
ALTER TABLE public.guestbook_signatures ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read guestbook signatures" ON public.guestbook_signatures FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Visitors can add guestbook signatures" ON public.guestbook_signatures FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE INDEX guestbook_signatures_created_at_idx ON public.guestbook_signatures (created_at DESC, id DESC);
CREATE FUNCTION public.validate_guestbook_signature() RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.display_name := btrim(NEW.display_name);
  IF char_length(NEW.display_name) < 1 OR char_length(NEW.display_name) > 40 THEN
    RAISE EXCEPTION 'Name must be between 1 and 40 characters';
  END IF;
  IF char_length(NEW.signature_data) < 30 OR char_length(NEW.signature_data) > 120000 OR NEW.signature_data NOT LIKE 'data:image/png;base64,%' THEN
    RAISE EXCEPTION 'Invalid signature image';
  END IF;
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.validate_guestbook_signature() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER validate_guestbook_signature_before_insert
BEFORE INSERT ON public.guestbook_signatures
FOR EACH ROW EXECUTE FUNCTION public.validate_guestbook_signature();