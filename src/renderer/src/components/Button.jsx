import React from 'react'

function Button({ variant = "primary", children, className = "", ...props }) {
    return (
        <button className={`btn btn--${variant} ${className}`} {...props}>
            {children}
        </button>
    );
}

export default Button