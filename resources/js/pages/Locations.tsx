import { Head, Link } from '@inertiajs/react';
import { useEffect, useState } from 'react';

interface LocationOption {
    id: number;
    name: string;
    bn_name: string | null;
}

const levels = [
    { label: 'Division', bengali: 'বিভাগ', resource: 'divisions' },
    { label: 'District', bengali: 'জেলা', resource: 'districts' },
    { label: 'Upazila', bengali: 'উপজেলা', resource: 'upazilas' },
    { label: 'Union', bengali: 'ইউনিয়ন', resource: 'unions' },
];

interface SelectProps {
    label: string;
    bengali: string;
    options: LocationOption[];
    value?: LocationOption;
    onChange: (option?: LocationOption) => void;
    placeholder: string;
    disabled?: boolean;
}

function LocationSelect({ label, bengali, options, value, onChange, placeholder, disabled }: SelectProps) {
    return (
        <label className="flex flex-col gap-2.5">
            <span className="flex items-baseline gap-2 font-semibold">
                {label}
                <span lang="bn" className="text-sm font-normal text-stone-500">
                    {bengali}
                </span>
            </span>
            <select
                className="min-h-12 w-full rounded-lg border border-stone-300 bg-white px-3 text-base outline-offset-2 focus-visible:outline-2 focus-visible:outline-teal-700 disabled:border-stone-200 disabled:bg-stone-50 disabled:text-stone-500"
                value={value?.id ?? ''}
                disabled={disabled}
                onChange={(event) => onChange(options.find((option) => String(option.id) === event.target.value))}
            >
                <option value="">{placeholder}</option>
                {options.map((option) => (
                    <option key={option.id} value={option.id}>
                        {option.name}
                        {option.bn_name && ` · ${option.bn_name}`}
                    </option>
                ))}
            </select>
        </label>
    );
}

function ChildSelect({
    url,
    parentLabel,
    ...props
}: Omit<SelectProps, 'options' | 'placeholder'> & {
    url?: string;
    parentLabel: string;
}) {
    const [options, setOptions] = useState<LocationOption[]>();
    const [failed, setFailed] = useState(false);
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        if (!url) return;
        const controller = new AbortController();
        async function load(endpoint: string) {
            try {
                const response = await fetch(endpoint, {
                    headers: { Accept: 'application/json' },
                    signal: controller.signal,
                });
                if (!response.ok) throw new Error();
                const data: LocationOption[] = await response.json();
                if (!controller.signal.aborted) setOptions(data);
            } catch {
                if (!controller.signal.aborted) setFailed(true);
            }
        }
        void load(url);
        return () => controller.abort();
    }, [url, attempt]);

    const label = props.label.toLowerCase();
    let placeholder = `Select a ${label}`;
    if (!url) placeholder = `Choose a ${parentLabel.toLowerCase()} first`;
    else if (failed) placeholder = 'Could not load options';
    else if (!options) placeholder = 'Loading…';
    else if (!options.length) placeholder = 'No options available';

    return (
        <div>
            <LocationSelect {...props} options={options ?? []} placeholder={placeholder} disabled={!options?.length} />
            {failed && (
                <div role="alert" className="mt-2 text-sm text-red-800">
                    Unable to load {label} options.{' '}
                    <button
                        type="button"
                        className="underline"
                        onClick={() => {
                            setFailed(false);
                            setAttempt(attempt + 1);
                        }}
                    >
                        Try again
                    </button>
                </div>
            )}
        </div>
    );
}

export default function Locations({ divisions }: { divisions: LocationOption[] }) {
    const [selected, setSelected] = useState<LocationOption[]>([]);
    function choose(index: number, option?: LocationOption) {
        const parents = selected.slice(0, index);
        setSelected(option ? [...parents, option] : parents);
    }

    return (
        <div className="min-h-screen bg-[#f6f7f2] text-stone-900">
            <Head title="Bangladesh address" />
            <main className="mx-auto max-w-3xl px-5 py-10 sm:px-8 sm:py-16">
                <Link href="/" className="text-sm font-medium text-teal-800 underline-offset-4 hover:underline">
                    ← Home
                </Link>
                <header className="mt-9 mb-7">
                    <h1 className="font-serif text-5xl tracking-tight text-teal-950 sm:text-6xl">Bangladesh address</h1>
                    <p className="mt-3 text-stone-600">
                        Choose a division to explore its districts, upazilas, and unions.
                    </p>
                </header>
                <section
                    aria-label="Address selection"
                    className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-8"
                >
                    <div className="grid gap-x-6 gap-y-7 sm:grid-cols-2">
                        <LocationSelect
                            {...levels[0]}
                            options={divisions}
                            value={selected[0]}
                            onChange={(option) => choose(0, option)}
                            disabled={!divisions.length}
                            placeholder={divisions.length ? 'Select a division' : 'No divisions available'}
                        />
                        {levels.slice(1).map((level, parentIndex) => {
                            const parent = selected[parentIndex];
                            const parentLevel = levels[parentIndex];
                            return (
                                <ChildSelect
                                    key={`${level.resource}-${parent?.id ?? ''}`}
                                    {...level}
                                    url={parent && `/locations/${parentLevel.resource}/${parent.id}/${level.resource}`}
                                    parentLabel={parentLevel.label}
                                    value={selected[parentIndex + 1]}
                                    onChange={(option) => choose(parentIndex + 1, option)}
                                />
                            );
                        })}
                    </div>
                </section>
                <div aria-live="polite">
                    {selected.length > 0 && (
                        <section className="mt-5 border-l-2 border-teal-700 py-1 pl-4">
                            <h2 className="text-sm font-medium text-teal-800">Selected address</h2>
                            <p className="mt-1 text-lg">
                                {selected
                                    .map((item) => item.name)
                                    .toReversed()
                                    .join(', ')}
                            </p>
                        </section>
                    )}
                </div>
            </main>
        </div>
    );
}
