import classnames from "classnames";
import PersonFilledIcon from "uireload/icons/PersonFilled";
import { Avatar } from "@/components/Elements";

import styles from "./AvatarInitials.module.css";

type Props = {
  initials: string;
  size?: number;
  className?: string;
};

/**
 * Live preview of the initials derived from the name fields. Decorative: the
 * names themselves are right beside it, so it is hidden from assistive tech.
 */
const AvatarInitials = ({ initials, size = 88, className }: Props) => (
  <div
    className={classnames(styles.wrapper, className)}
    data-testid="avatar-initials"
    aria-hidden="true"
  >
    <Avatar
      className={styles.avatar}
      size={size}
      style={{ fontSize: size / 2.6 }}
    >
      {initials || <PersonFilledIcon className={styles.icon} />}
    </Avatar>
  </div>
);

export default AvatarInitials;