import { useEffect, useState } from "react";
import { useParams } from "react-router";
import { getBuyoutProposals } from "../api/buyout";
import BuyoutProposalTable from "../components/buyout/BuyoutProposalTable";

export default function BuyoutsPage() {

  const { id } = useParams();

  const [proposals, setProposals] = useState<any[]>([]);

  useEffect(() => {

    const load = async () => {

      const res = await getBuyoutProposals(id as string);

      setProposals(res.data.proposals);

    };

    load();

  }, [id]);

  return (
    <div className="p-8">

      <h1 className="text-2xl mb-6">
        Buyout Proposals
      </h1>

      <BuyoutProposalTable proposals={proposals} />

    </div>
  );
}