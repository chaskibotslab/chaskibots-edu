-- Contraseña propia del personal (administrador y docentes), guardada cifrada (scrypt).
-- Vacía = la cuenta sigue entrando con su código de acceso.
-- Ya aplicada en producción el 2026-12-02.
alter table public.users add column if not exists password_hash text;
comment on column public.users.password_hash is 'Contraseña cifrada (scrypt) de administrador y docentes. Nunca texto legible.';

-- Si el administrador olvida su contraseña (nadie más puede restablecérsela),
-- esto lo devuelve a entrar con su código de acceso para poner otra:
--   update public.users set password_hash = null, password = access_code where email = 'CORREO_DEL_ADMIN';
