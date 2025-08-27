interface Props {
  type: string;
  value: string | number;
  index?: number; // ใช้กำหนด odd/even
}

const MetricCard = ({ type, value, index }: Props) => {
  // เลือกสีสลับ odd/even
  const bgColor = index !== undefined
    ? index % 2 === 0
      ? "bg-lamaPurple"
      : "bg-lamaYellow"
    : "bg-lamaPurple";

  return (
    <div className={`rounded-2xl p-4 flex flex-col justify-between ${bgColor} text-black min-w-[130px]`}>
      <h2 className="text-sm font-medium">{type}</h2>
      <h1 className="text-2xl font-bold my-2">{value}</h1>
    </div>
  );
};

export default MetricCard;
