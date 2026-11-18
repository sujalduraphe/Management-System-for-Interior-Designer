import useFetch from "./useFetch";

export default function useOptions(url, getLabel = (item) => item.name, params) {
  const { data } = useFetch(url, { sort: "name", ...params });
  return (data?.data || []).map((item) => ({ value: item._id, label: getLabel(item), item }));
}
