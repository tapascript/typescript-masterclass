import { useRef, useState } from "react";

type ButtonProps = {
    label: string;
    onClick: () => void;
    disabled?: boolean;
};

function Button({ label, onClick, disabled = false }: ButtonProps) {
    return (
        <button onClick={onClick} disabled={disabled}>
            {label}
        </button>
    );
}

<Button label="Save" onClick={() => console.log("Saved")} />;

type CardProps = {
    children: React.ReactNode;
};

function Card({ children }: CardProps) {
    return <div className="card">{children}</div>;
}

<Card>
    <h2>User Profile</h2>
    <p>Welcome back!</p>
</Card>;

type User = {
    id: number;
    name: string;
    email: string;
};

const [users, setUsers] = useState<User[]>([]);
setUsers((previousUsers) => [
    ...previousUsers,
    {
        id: 2,
        name: "Alex",
        email: "alex@example.com",
    },
]);

function SearchBox() {
    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        console.log(event.target.value);
    };

    return <input onChange={handleChange} />;
}

const inputRef = useRef<HTMLInputElement>(null);

<input ref={inputRef} />;

function SearchBoxV2() {
    const inputRef = useRef<HTMLInputElement>(null);
    const focusInput = () => {
        inputRef.current?.focus();
    };
    return (
        <>
            <input ref={inputRef} />
            <button onClick={focusInput}>Focus input</button>
        </>
    );
}

type UseToggleReturn = {
    value: boolean;
    toggle: () => void;
};
function useToggle(initialValue = false): UseToggleReturn {
    const [value, setValue] = useState(initialValue);
    const toggle = () => {
        setValue((previousValue) => !previousValue);
    };

    return {
        value,
        toggle,
    };
}

function ToggleExample() {
    const { value, toggle } = useToggle();
    return <button onClick={toggle}>{value ? "ON" : "OFF"}</button>;
}

async function fetchUsers(): Promise<User[]> {
    const response = await fetch("/api/users");
    if (!response.ok) {
        throw new Error("Failed to fetch users");
    }
    return response.json();
}

const [loading, setLoading] = useState(false);
const [error, setError] = useState<string | null>(null);

type RequestState<T> =
    | { status: "loading" }
    | { status: "success"; data: T }
    | { status: "error"; message: string };

function UserList({ state }: { state: RequestState<User[]> }) {
    if (state.status === "loading") {
        return <p>Loading users...</p>;
    }
    if (state.status === "error") {
        return <p>{state.message}</p>;
    }
    return (
        <ul>
            {state.data.map((user) => (
                <li key={user.id}>{user.name}</li>
            ))}
        </ul>
    );
}
