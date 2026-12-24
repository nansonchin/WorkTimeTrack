import z from "zod";
import { useLogin } from "../hooks/useAuth";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { SystemWindow } from "../components/SystemWindow/SystemWindow";
import { Field } from "../components/FormField/Field";
import styles from "../components/FormField/Form.module.scss";
import { Button } from "../components/Button/Button";

const schema = z.object({
  email: z.email("Enter a valid email"),
  password: z.string().min(1, "Enter your password"),
  rememberMe: z.boolean(),
});

export function LoginPage() {
  const login = useLogin();
  const { register, handleSubmit, formState } = useForm<z.infer<typeof schema>>(
    {
      resolver: zodResolver(schema),
      defaultValues: { email: "", password: "", rememberMe: false },
    },
  );
  return (
    <main className="screen">
      <SystemWindow title="WorkTrack System">
        <form className={styles.form} onSubmit={handleSubmit((v)=>login.mutate(v))} noValidate>
          <Field
            label="Email"
            type="email"
            autoComplete="username"
            error={formState.errors.email?.message}
            {...register("email")}
          />
          <Field
            label="Password"
            type="password"
            autoComplete="current-password"
            error={formState.errors.password?.message}
            {...register("password")}
          />
          <label className={styles.check}>
            <input type="checkbox" {...register("rememberMe")} /> Remember me
          </label>
          <Button type="submit" disabled={login.isPending}>
            {login.isPending? "Logging in... ":"Log in"}
          </Button>
        </form>
      </SystemWindow>
    </main>
  );
}
