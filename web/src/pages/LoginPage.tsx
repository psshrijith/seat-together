import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { logIn, signUp } from "../api";
import { mainButton } from "../constants";
import { FormSwitch } from "../components/login/FormSwitch";
import { PasswordField } from "../components/login/PasswordField";
import { TextField } from "../components/login/TextField";
import { TheatrePanel } from "../components/login/TheatrePanel";

export function LoginPage() {
  const [isNewUser, setIsNewUser] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const login = useMutation({
    mutationFn: () => (isNewUser ? signUp(name, email, password) : logIn(email, password)),
    onSuccess: (user) => {
      queryClient.setQueryData(["me"], user);
      queryClient.invalidateQueries({ queryKey: ["seats"] });
      // Go back to the page they came from
      navigate(location.state?.from ?? "/");
    },
  });

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    login.mutate();
  }

  function switchForm(newUser: boolean) {
    setIsNewUser(newUser);
    login.reset();
  }

  // One seat lights up for each finished field. Logging in needs no name, so that seat is already lit
  const finishedFields = [
    !isNewUser || name !== "",
    email.includes("@"),
    password.length >= (isNewUser ? 8 : 1),
  ];
  const litSeats = finishedFields.filter(Boolean).length;

  return (
    <main className="grid min-h-dvh grid-rows-[auto_1fr] bg-card md:grid-cols-2 md:grid-rows-1">
      <TheatrePanel litSeats={litSeats} />

      <form
        onSubmit={handleSubmit}
        className="mx-auto flex w-full max-w-xl flex-col gap-5 px-6 py-8 md:justify-center md:px-10"
      >
        <FormSwitch isNewUser={isNewUser} onChange={switchForm} />

        <div className="my-3">
          <h1 className="text-4xl leading-none font-extrabold tracking-tight lg:text-6xl">
            {isNewUser ? "Join the crowd" : "Welcome back"}
          </h1>
          <p className="mt-3 text-lg text-muted">
            {isNewUser
              ? "Create an account, then book your first seats."
              : "Log in to book and pay for your seats."}
          </p>
        </div>

        {isNewUser && (
          <TextField label="Name" value={name} autoComplete="name" onChange={setName} />
        )}
        <TextField
          label="Email"
          type="email"
          value={email}
          autoComplete="email"
          onChange={setEmail}
        />
        <PasswordField password={password} isNewUser={isNewUser} onChange={setPassword} />

        {login.isError && (
          <p role="alert" className="rounded-xl bg-danger/10 p-4 text-danger">
            {login.error.message}
          </p>
        )}

        <button disabled={login.isPending} className={`${mainButton} mt-2`}>
          {login.isPending ? "One moment..." : isNewUser ? "Create account" : "Log in"}
        </button>
      </form>
    </main>
  );
}
