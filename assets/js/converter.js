(() => {
    "use strict";

    /* ========================================
       SHARED TOOLS
    ======================================== */

    // Number input, display and two-way conversion. Taken from the J3FFTECH Smart Calculator.

    function parseNumber(text) {

        const normalized = text.trim().replace(/−/g, "-");
        const isGrouped = /^[+-]?\d{1,3}(?:,\d{3})+(?:\.\d*)?$/.test(normalized);
        const plain = isGrouped ? normalized.replace(/,/g, "") : normalized;

        if (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(plain)) {
            throw new Error("Enter a number such as 1250.5");
        }

        return Number(plain);
    }

    // Calculations keep full precision. Only the display is rounded:
    // to the given decimals from 1 upward, and to 6 digits below 1. Without decimals, nothing is rounded away.
    function formatNumber(number, decimals) {

        if (!Number.isFinite(number)) {
            throw new Error("This number is too large to convert.");
        }

        // Removes the sign of zero, and the last digits that calculations cannot keep exact.
        number = Number.isInteger(number) ? number + 0 : Number(number.toPrecision(15));

        const size = Math.abs(number);
        const digits = decimals === undefined ? 15 : 6;

        if (size >= 1e21 || (size > 0 && size < 1e-6)) {
            return String(Number(number.toPrecision(digits)));
        }

        return number.toLocaleString("en-US", size >= 1 && decimals !== undefined
            ? { maximumFractionDigits: decimals }
            : { maximumSignificantDigits: digits });
    }

    async function copyText(text) {
        try {

            await navigator.clipboard.writeText(text);

            return `Copied ${text}`;

        } catch (_) {

            return "Copy is unavailable in this browser context.";
        }
    }

    // Connects two number fields. The field typed in last keeps its number, and the other one shows the result.
    // convert(value, isReverse) returns the result, or null while no rate is available. Its errors are shown.
    // symbols() returns the symbols of the upper and the lower field.
    function connectFields({ id, copyId, clearId, decimals, convert, symbols }) {

        const upper = document.getElementById(`${id}ValueFrom`);
        const lower = document.getElementById(`${id}ValueTo`);
        const status = document.getElementById(`${id}Status`);
        const copyButton = document.getElementById(copyId);

        let source = upper;

        const getOutput = () => source === upper ? lower : upper;
        const removeSeparators = text => text.replace(/,/g, "");

        // A result stays hidden from view, because the field shows it. Screen readers still announce it.
        function setStatus(message, { isError = false, isVisible = true } = {}) {
            status.textContent = message;
            status.classList.toggle("is-error", isError);
            status.classList.toggle("visually-hidden", !isVisible);
            source.setAttribute("aria-invalid", String(isError));
            getOutput().setAttribute("aria-invalid", "false");
        }

        function showResult(text) {

            const output = getOutput();

            // Separators would disturb typing.
            output.value = document.activeElement === output ? removeSeparators(text) : text;
            copyButton.disabled = text === "";
        }

        function update() {

            try {

                const isReverse = source === lower;
                const value = source.value.trim() === "" ? null : parseNumber(source.value);
                const result = value === null ? null : convert(value, isReverse);

                if (result === null) {
                    showResult("");
                    setStatus("", { isVisible: false });
                    return;
                }

                const shown = formatNumber(result, decimals);
                const [from, to] = isReverse ? symbols().reverse() : symbols();
                const output = getOutput();

                showResult(shown);

                // A number that is too long for its field is also written below.
                setStatus(`${formatNumber(value)} ${from} = ${shown} ${to}`,
                    { isVisible: output.scrollWidth > output.clientWidth });

            } catch (error) {
                showResult("");
                setStatus(error.message, { isError: true });
            }
        }

        [upper, lower].forEach(field => {

            field.addEventListener("input", () => {
                source = field;
                update();
            });

            field.addEventListener("focus", () => {
                // Typed text is never changed. Removing the comma of "1,5" would turn it into 15.
                if (field === getOutput()) field.value = removeSeparators(field.value);
            });

            field.addEventListener("blur", update);
        });

        document.getElementById(clearId).addEventListener("click", () => {

            source = upper;
            upper.value = "";
            update();
            upper.focus();
        });

        copyButton.addEventListener("click", async () => {
            setStatus(await copyText(removeSeparators(getOutput().value)));
        });

        return { upper, lower, update };
    }

    // Shows the value of one source unit, such as "1 Hour = 60 Minutes".
    function showRate(id, from, value, to) {
        document.getElementById(`${id}RateFrom`).textContent = from;
        document.getElementById(`${id}RateTo`).textContent = `${value} ${to}`.trim();
    }

    window.ConverterTools = Object.freeze({ formatNumber, connectFields, showRate });

})();
