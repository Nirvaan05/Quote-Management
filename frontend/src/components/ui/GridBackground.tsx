'use client';

import { InteractiveGridPattern } from './InteractiveGridPattern';

export function GridBackground() {
    return (
        <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
            <InteractiveGridPattern
                width={50}
                height={50}
                squares={[40, 30]}
                className="opacity-40 pointer-events-auto"
                squaresClassName="stroke-cyan-500/20"
            />
        </div>
    );
}
