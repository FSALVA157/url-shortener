interface StatsBadgeProps {
  count: number;
}

export default function StatsBadge({ count }: StatsBadgeProps) {
  return (
    <span
      style={{
        display: 'inline-block',
        background: '#e0e0e0',
        borderRadius: 12,
        padding: '2px 10px',
        fontSize: 13,
        fontWeight: 600,
      }}
    >
      {count} click{count !== 1 ? 's' : ''}
    </span>
  );
}
