import { acceptBuyout } from "../../api/buyout";
import { useNavigate } from "react-router";

export default function BuyoutProposalTable({ proposals }: any) {

  const navigate = useNavigate();

  const accept = async (id: string) => {
    await acceptBuyout(id);
    navigate(`/buyout/${id}`);
  };

  return (
    <table className="w-full border border-border-gray">

      <thead>
        <tr className="bg-card-bg">
          <th className="p-2">Buyer</th>
          <th className="p-2">Premium</th>
          <th className="p-2">Offer</th>
          <th className="p-2">Status</th>
          <th className="p-2">Action</th>
        </tr>
      </thead>

      <tbody>

        {proposals.map((p: any) => (

          <tr key={p.buyout_id} className="text-center">

            <td className="p-2">{p.buyer_id}</td>
            <td className="p-2">{p.premium}%</td>
            <td className="p-2">{p.offer_price}</td>
            <td className="p-2">{p.status}</td>

            <td className="p-2">

              {p.status === "PENDING" && (
                <button
                  onClick={() => accept(p.buyout_id)}
                  className="border px-3 py-1 rounded"
                >
                  Accept
                </button>
              )}

            </td>

          </tr>

        ))}

      </tbody>

    </table>
  );
}