import { ComponentProps } from "react";
import styles from "../FormField/Form.module.scss";

export function Button (props:ComponentProps<"button">){
    return(
        <button className={styles.button} {...props}/>
    )
}