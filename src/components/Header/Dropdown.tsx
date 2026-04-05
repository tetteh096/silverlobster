import { useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";

const Dropdown = ({ menuItem, stickyMenu }) => {
  const [dropdownToggler, setDropdownToggler] = useState(false);
  const pathUrl = usePathname();
  const isActive = pathUrl.includes(menuItem.title);

  return (
    <li
      onClick={() => setDropdownToggler(!dropdownToggler)}
      className={`group relative before:w-0 before:h-[3px] before:absolute before:left-0 before:top-0 before:rounded-b-[3px] before:ease-out before:duration-200 hover:before:w-full ${
        stickyMenu ? "before:bg-[#D4AF37]" : "before:bg-[#F8D7A1]"
      } ${
        isActive && "before:!w-full"
      }`}
    >
      <a
        href="#"
        className={`text-custom-sm font-medium flex items-center gap-1.5 capitalize transition-colors ${
          stickyMenu ? "xl:py-4" : "xl:py-6"
        } ${
          stickyMenu
            ? isActive
              ? "!text-[#D4AF37] hover:text-[#D4AF37]"
              : "text-[#16a34a] hover:text-[#D4AF37]"
            : isActive
              ? "!text-[#F8D7A1] hover:text-[#F8D7A1]"
              : "text-white hover:text-[#F8D7A1]"
        }`}
      >
        {menuItem.title}
        <svg
          className="fill-current cursor-pointer"
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M2.95363 5.67461C3.13334 5.46495 3.44899 5.44067 3.65866 5.62038L7.99993 9.34147L12.3412 5.62038C12.5509 5.44067 12.8665 5.46495 13.0462 5.67461C13.2259 5.88428 13.2017 6.19993 12.992 6.37964L8.32532 10.3796C8.13808 10.5401 7.86178 10.5401 7.67453 10.3796L3.00787 6.37964C2.7982 6.19993 2.77392 5.88428 2.95363 5.67461Z"
            fill=""
          />
        </svg>
      </a>

      {/* <!-- Dropdown Start --> */}
      <ul
        className={`dropdown ${dropdownToggler && "flex"} ${
          stickyMenu
            ? "xl:group-hover:translate-y-0"
            : "xl:group-hover:translate-y-0"
        }`}
        style={stickyMenu ? undefined : { backgroundColor: "rgba(9, 19, 35, 0.96)", borderColor: "rgba(255,255,255,0.12)" }}
      >
        {menuItem.submenu.map((item, i) => (
          <li key={i}>
            <Link
              href={item.path}
              className={`flex text-custom-sm py-[7px] px-4.5 transition-colors ${
                stickyMenu
                  ? pathUrl === item.path
                    ? "text-[#D4AF37] bg-gray-1"
                    : "text-[#16a34a] hover:text-[#D4AF37] hover:bg-gray-1"
                  : pathUrl === item.path
                    ? "text-[#F8D7A1] bg-white/10"
                    : "text-white/90 hover:text-[#F8D7A1] hover:bg-white/10"
              } `}
            >
              {item.title}
            </Link>
          </li>
        ))}
      </ul>
    </li>
  );
};

export default Dropdown;
