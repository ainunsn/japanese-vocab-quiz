interface Header {
  reviewKanji: () => void;
}

function Header({ reviewKanji }: Header) {
  // const [lang, setLang] = useState<Lang>('id');

  return (
    <>
      {/* <button onClick={() => setLang(lang === 'id' ? 'en' : 'id')} className="rounded-full border border-orange-300 px-3 py-1 text-sm text-orange-700 hover:bg-orange-100">
        {lang === 'id' ? 'Bahasa Indonesia' : 'English'}
      </button> */}
      <button onClick={reviewKanji} className="rounded-full border border-orange-300 px-3 py-1 text-sm text-orange-700 hover:bg-orange-100">
        Review Kanji
      </button>
    </>
  );
}

export default Header;
