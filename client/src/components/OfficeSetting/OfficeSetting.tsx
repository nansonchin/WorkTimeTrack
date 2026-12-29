import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { api } from "../../api/client";
import { getPosition } from "../../lib/location";
import styles from "../../pages/AdminPage.module.scss";
import { Field } from "../FormField/Field";
import { Button } from "../Button/Button";

interface Office {
  latitude: number;
  longitude: number;
  radius: number;
}

function OfficeForm({ office }: { office: Office | null }) {
  const client = useQueryClient();
  const [latitude, setLatitude] = useState(String(office?.latitude ?? ""));
  const [longitude, setLongitude] = useState(String(office?.longitude ?? ""));
  const [radius, setRadius] = useState(String(office?.radius ?? 100));

  const onSuccess = () => {
    (client.invalidateQueries({ queryKey: ["admin", "office"] }),
      client.invalidateQueries({ queryKey: ["today"] }));
  };

  const save = useMutation({
    mutationFn: () =>
      api(
        "/admin/office",
        {
          latitude: Number(latitude),
          longitude: Number(longitude),
          radius: Number(radius),
        },
        "PUT",
      ),
    onSuccess,
  });

  const remove = useMutation({
    mutationFn: () => api("/admin/office", undefined, "DELETE"),
    onSuccess: () => {
      setLatitude("");
      setLongitude("");
      onSuccess();
    },
  });

  const locate = useMutation({
    mutationFn: getPosition,
    onSuccess: (p) => {
      setLatitude(p.latitude.toFixed(6));
      setLongitude(p.longitude.toFixed(6));
    },
  });

  const error = save.error?? remove.error ?? locate.error;

  return(
        <article className={styles.card}>
      <p>{office ? "Location check is on." : "Location check is off."}</p>
      <Field label="Latitude" type="number" step="any" value={latitude} onChange={(e) => setLatitude(e.target.value)} />
      <Field label="Longitude" type="number" step="any" value={longitude} onChange={(e) => setLongitude(e.target.value)} />
      <Field label="Allowed radius (metres)" type="number" min={30} max={5000} value={radius} onChange={(e) => setRadius(e.target.value)} />
      <Button onClick={() => locate.mutate()} disabled={locate.isPending}>Use my current location</Button>
      <Button onClick={() => save.mutate()} disabled={!latitude || !longitude || save.isPending}>Save</Button>
      {office && <Button onClick={() => remove.mutate()} disabled={remove.isPending}>Turn off location check</Button>}
      {error && <p className={styles.error} role="alert">{error.message}</p>}
    </article>
  )
}

export function OfficeSettings(){
  const query = useQuery({
    queryKey: ["admin", "office"],
    queryFn: async () => (await api<{ office: Office | null }>("/admin/office")).office,
  });

  if (query.isPending) return <p>Loading...</p>;
  if (query.error) return <p role="alert">{query.error.message}</p>;
  return <OfficeForm office={query.data} />;
}