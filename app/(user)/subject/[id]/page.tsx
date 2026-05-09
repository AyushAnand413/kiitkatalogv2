export default function SubjectPage({ params }: { params: { id: string } }) {
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold">Subject Details</h1>
      <p className="mt-4">Details for subject ID: {params.id}</p>
    </div>
  );
}
