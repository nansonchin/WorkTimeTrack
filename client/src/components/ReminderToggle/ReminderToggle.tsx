import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { currentSubscription, disablePush, enablePush, pushSupported } from "../../lib/push";
import { Button } from "../Button/Button";

export function ReminderToggle() {
  const client = useQueryClient();
  const enabled = useQuery({
    queryKey: ["push"],
    queryFn: async () => Boolean(await currentSubscription()),
    enabled: pushSupported(),
  });

  const toggle = useMutation({
    mutationFn:()=>(enabled.data? disablePush():enablePush()),
    onSettled:()=>client.invalidateQueries({queryKey:["push"]})
  })

  if (!pushSupported()) return <p>This browser does not support reminders. On iPhone, add the app to the Home Screen first.</p>;

  return(
    <>
        <Button onClick={()=>toggle.mutate()} disabled={toggle.isPending}>
            {enabled.data? "Turn off reminders" :"Turn on reminders"}
        </Button>
        {toggle.error && <p role="alert">{toggle.error.message}</p>}
    </>
  )
}
