import React from 'react';
import { useStore } from '../../lib/store';

const PrivacyBlur = ({ children, amount, currency = 'MXN' }) => {
    const { isPrivacyMode } = useStore();

    if (isPrivacyMode) {
        return <span className="blur-sm select-none opacity-70">$ ****</span>;
    }

    if (amount !== undefined) {
        return new Intl.NumberFormat('es-MX', { style: 'currency', currency }).format(amount);
    }

    return children;
};

export default PrivacyBlur;
