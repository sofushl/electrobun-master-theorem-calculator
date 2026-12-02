import { useState } from "react";
import "./MasterTheorem.css";

export default function MasterTheorem() {
    const [a, setA] = useState(2);
    const [b, setB] = useState(2);
    const [k, setK] = useState(1);

    const valid = a >= 1 && b > 1;

    // Calculate log_b(a)
    const d = Math.log(a) / Math.log(b);

    // Compare the two exponents
    const equal = Math.abs(d - k) < 1e-9;
    const masterCase = equal ? 2 : d > k ? 1 : 3;

    function power(x: number): string {
        if (x === 0) return "1";
        if (x === 1) return "n";
        return `n^${Number(x.toFixed(4))}`;
    }

    const complexity =
        masterCase === 1
            ? power(d)
            : masterCase === 2
                ? d === 0
                    ? "log n"
                    : `${power(d)} log n`
                : power(k);

    const description = {
        1: "Leaves dominate",
        2: "Equal work per level",
        3: "Root dominates",
    }[masterCase];

    // Calculate relative work at each recursion level
    const ratio = a / Math.pow(b, k);

    const levels = Array.from({ length: 6 }, (_, i) => Math.pow(ratio, i));

    const maximum = Math.max(...levels);

    const color = {
        1: "#16a34a",
        2: "#3b82f6",
        3: "#ea580c",
    }[masterCase];

    return (
        <div className="master-theorem">
            <h1>Master Theorem Calculator</h1>

            <h2 className="recurrence">
                T(n) = {a}T(n/{b}) + {power(k)}
            </h2>

            <div className="controls">
                <label>
                    Recursive calls (a)
                    <input
                        type="number"
                        min={1}
                        step={1}
                        value={a}
                        onChange={(e) => setA(Number(e.target.value))}
                    />
                </label>

                <label>
                    Division factor (b)
                    <input type="number" min={2} value={b} onChange={(e) => setB(Number(e.target.value))} />
                </label>

                <label>
                    Exponent (k)
                    <input
                        type="number"
                        min={0}
                        step={0.5}
                        value={k}
                        onChange={(e) => setK(Number(e.target.value))}
                    />
                </label>
            </div>

            {valid ? (
                <>
                    <h3>
                        log<sub>{b}</sub>({a}) = {d.toFixed(4)}
                    </h3>

                    <p>
                        Case {masterCase}: {description}
                    </p>

                    <h2 className="complexity">Θ({complexity})</h2>

                    <h3>Work per recursion level</h3>

                    <div className="chart">
                        {levels.map((work, i) => (
                            <div className="chart-row" key={i}>
                                <span className="chart-label">Level {i}</span>
                                <div className="chart-track">
                                    <div
                                        className="chart-bar"
                                        style={{
                                            width: `${(100 * work) / maximum}%`,
                                            backgroundColor: color,
                                        }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            ) : (
                <p className="invalid">Requires a ≥ 1 and b &gt; 1.</p>
            )}

            <div className="presets">
                <button
                    onClick={() => {
                        setA(2);
                        setB(2);
                        setK(1);
                    }}
                >
                    Merge Sort
                </button>

                <button
                    onClick={() => {
                        setA(1);
                        setB(2);
                        setK(0);
                    }}
                >
                    Binary Search
                </button>

                <button
                    onClick={() => {
                        setA(8);
                        setB(2);
                        setK(2);
                    }}
                >
                    Matrix Multiplication
                </button>
            </div>
        </div>
    );
}
