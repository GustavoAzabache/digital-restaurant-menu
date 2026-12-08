import type { SVGAttributes } from 'react';

export default function AppLogoIcon(props: SVGAttributes<SVGElement>) {
    return (
        <svg
            {...props}
            viewBox="0 0 40 40"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
        >
            <path
                d="M11 26.5V22.5C7.686 22.1 5.5 19.35 5.5 16.2C5.5 12.75 8.3 10 11.75 10C12.35 10 12.93 10.09 13.48 10.25C14.7 7.72 17.2 6 20 6C22.8 6 25.3 7.72 26.52 10.25C27.07 10.09 27.65 10 28.25 10C31.7 10 34.5 12.75 34.5 16.2C34.5 19.35 32.314 22.1 29 22.5V26.5"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <path
                d="M10.5 26.5H29.5V31C29.5 32.1046 28.6046 33 27.5 33H12.5C11.3954 33 10.5 32.1046 10.5 31V26.5Z"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <path
                d="M15.5 22.5V26.5M20 21.5V26.5M24.5 22.5V26.5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
            />
        </svg>
    );
}
