export default function GlassCard({ children, className = '', hover = false, glow = false, ...props }) {
    return (
        <div
            className={`glass ${hover ? 'glass-hover' : ''} ${glow ? 'neon-glow' : ''} p-5 ${className}`}
            {...props}
        >
            {children}
        </div>
    );
}
