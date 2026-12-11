DROP POLICY IF EXISTS "Public room state is readable" ON public.rooms;
REVOKE SELECT ON public.rooms FROM anon, authenticated;