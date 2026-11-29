package demo.desk;
import org.springframework.stereotype.Service;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import java.util.*;
@Service
public class DeskService {
 private final DeskRepository repo;
 public DeskService(DeskRepository repo) { this.repo=repo; }
 public List<DeskRecord> list(String q) {
  String query=q.strip().toLowerCase(Locale.ROOT);
  return repo.all().stream().filter(d->String.join(" ",d.title(),d.owner(),d.category(),d.stage(),d.context(),d.notes()).toLowerCase(Locale.ROOT).contains(query)).toList();
 }
 public DeskRecord save(String id,DeskRecord.Input v) {
  if (!Set.of("Model version","Service terms","Data handling").contains(v.category()) || !Set.of("Received","Impact review","Accepted").contains(v.stage()))
   throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Pick an available change type and stage.");
  if (!v.context().strip().matches("CHANGE-[0-9]{2,6}")) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Enter a reference like CHANGE-27.");
  if (v.stage().equals("Accepted") && (v.amount()!=0))
   throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Collect all team acknowledgements before accepting the change.");
  if (v.stage().equals("Accepted") && v.notes().strip().length()<24)
   throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Describe the decision and the evidence before completing this record.");
  var input=new DeskRecord.Input(v.title().strip(),v.owner().strip(),v.category(),v.stage(),v.context().strip(),v.due(),v.notes().strip(),v.amount());
  try {
   if(id==null){id=UUID.randomUUID().toString();repo.insert(id,input);}
   else if(!repo.update(id,input)) throw new ResponseStatusException(HttpStatus.NOT_FOUND,"This record was not found.");
  } catch(DuplicateKeyException e) {
   throw new ResponseStatusException(HttpStatus.CONFLICT,"That reference already belongs to another record.",e);
  }
  return new DeskRecord(id,input.title(),input.owner(),input.category(),input.stage(),input.context(),input.due(),input.notes(),input.amount());
 }
}
