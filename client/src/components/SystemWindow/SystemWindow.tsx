import { ReactNode } from "react";
import styles from "./SystemWindow.module.scss"
export function SystemWindow({title,children}:{title:string,children:ReactNode}){
    return(
        <section className={styles.window}>
            <h1>{title}</h1>
            {children}
        </section>
    )
}